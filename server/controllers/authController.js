// server/controllers/authController.js
// MAJOR UPDATE: Password-based login added alongside Email OTP.
// - Registration: verifies Email OTP, then creates the account + shop WITH
//   a password the user sets during registration.
// - Login: now uses email + password (fast, no OTP needed every time).
// - Forgot Password: email -> OTP -> verify -> set new password.
// Email OTP is still used for registration verification and password reset,
// since it confirms the person owns that email address.

const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { db } = require("../config/firebase");
const { sendOtpEmail } = require("../config/mailer");
const { generateOtp, getOtpExpiry, isOtpExpired } = require("../utils/otpHelper");

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const SALT_ROUNDS = 10;

async function createSession(uid, email, role) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  await db.collection("sessions").doc(token).set({
    uid,
    email,
    role,
    expiresAt: expiresAt.toISOString(),
  });
  return token;
}

/**
 * STEP 1 (Registration or Forgot Password): Send a 6-digit OTP to the given
 * email. Stores the OTP temporarily in the "otps" collection, keyed by email.
 */
async function sendOtp(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const otp = generateOtp();
    const expiresAt = getOtpExpiry();

    await db.collection("otps").doc(email).set({
      otp,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
    });

    await sendOtpEmail(email, otp);

    res.json({ success: true, message: "OTP sent to your email" });
  } catch (err) {
    console.error("sendOtp error:", err);
    res.status(500).json({ error: "Failed to send OTP" });
  }
}

/**
 * STEP 2 (Registration): Verify OTP, create the user account (with a
 * hashed password) AND create their shop record (status "pending" until
 * admin approves).
 */
async function verifyOtpAndRegister(req, res) {
  try {
    const { email, otp, name, mobile, password, shopName, category, address } = req.body;

    if (!email || !otp || !name || !mobile || !password || !shopName || !category || !address) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const otpDoc = await db.collection("otps").doc(email).get();
    if (!otpDoc.exists) {
      return res.status(400).json({ error: "No OTP found. Please request a new one." });
    }

    const otpData = otpDoc.data();
    if (isOtpExpired(otpData.expiresAt)) {
      return res.status(400).json({ error: "OTP expired. Please request a new one." });
    }
    if (otpData.otp !== otp) {
      return res.status(400).json({ error: "Incorrect OTP" });
    }

    // Check if a user with this email already exists
    const existingUser = await db.collection("users").where("email", "==", email).get();
    if (!existingUser.empty) {
      return res.status(400).json({ error: "An account with this email already exists. Please login instead." });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Create user account
    const userRef = db.collection("users").doc();
    const uid = userRef.id;

    await userRef.set({
      uid,
      name,
      email,
      mobile,
      passwordHash,
      role: "shopOwner",
      blocked: false,
      createdAt: new Date().toISOString(),
    });

    // Create their shop (status "pending" until admin approves)
    const shopRef = db.collection("shops").doc();
    await shopRef.set({
      shopId: shopRef.id,
      ownerId: uid,
      shopName,
      category,
      subCategory: "",
      description: "",
      address,
      location: null,
      phone: mobile,
      photos: [],
      openingHours: { open: "", close: "" },
      homeDelivery: false,
      status: "pending", // pending | approved | rejected
      isFeatured: false,
      isVerified: false,
      isPremium: false,
      totalViews: 0,
      createdAt: new Date().toISOString(),
    });

    await db.collection("otps").doc(email).delete();

    // Log them in immediately after registering
    const token = await createSession(uid, email, "shopOwner");

    res.json({
      success: true,
      message: "Registration successful. Your shop is pending admin approval.",
      token,
      user: { uid, name, email, role: "shopOwner" },
      shopId: shopRef.id,
    });
  } catch (err) {
    console.error("verifyOtpAndRegister error:", err);
    res.status(500).json({ error: "Registration failed" });
  }
}

/**
 * LOGIN: Email + password. No OTP needed for normal login.
 */
async function loginWithPassword(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const userSnapshot = await db.collection("users").where("email", "==", email).get();
    if (userSnapshot.empty) {
      return res.status(404).json({ error: "No account found with this email. Please register first." });
    }

    const userData = userSnapshot.docs[0].data();

    if (userData.blocked) {
      return res.status(403).json({ error: "Your account has been blocked. Please contact support." });
    }

    if (!userData.passwordHash) {
      return res.status(400).json({ error: "This account has no password set. Please use 'Forgot Password' to set one." });
    }

    const passwordMatches = await bcrypt.compare(password, userData.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ error: "Incorrect password" });
    }

    const token = await createSession(userData.uid, email, userData.role);

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: { uid: userData.uid, name: userData.name, email, role: userData.role },
    });
  } catch (err) {
    console.error("loginWithPassword error:", err);
    res.status(500).json({ error: "Login failed" });
  }
}

/**
 * FORGOT PASSWORD STEP 1: Send OTP to the account's email (only if an
 * account with that email exists).
 */
async function forgotPasswordSendOtp(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const userSnapshot = await db.collection("users").where("email", "==", email).get();
    if (userSnapshot.empty) {
      return res.status(404).json({ error: "No account found with this email" });
    }

    const otp = generateOtp();
    const expiresAt = getOtpExpiry();

    await db.collection("otps").doc(email).set({
      otp,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
      purpose: "reset-password",
    });

    await sendOtpEmail(email, otp);

    res.json({ success: true, message: "OTP sent to your email" });
  } catch (err) {
    console.error("forgotPasswordSendOtp error:", err);
    res.status(500).json({ error: "Failed to send OTP" });
  }
}

/**
 * FORGOT PASSWORD STEP 2: Verify OTP + set a new password.
 */
async function resetPassword(req, res) {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: "Email, OTP and new password are required" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const otpDoc = await db.collection("otps").doc(email).get();
    if (!otpDoc.exists) {
      return res.status(400).json({ error: "No OTP found. Please request a new one." });
    }

    const otpData = otpDoc.data();
    if (isOtpExpired(otpData.expiresAt)) {
      return res.status(400).json({ error: "OTP expired. Please request a new one." });
    }
    if (otpData.otp !== otp) {
      return res.status(400).json({ error: "Incorrect OTP" });
    }

    const userSnapshot = await db.collection("users").where("email", "==", email).get();
    if (userSnapshot.empty) {
      return res.status(404).json({ error: "No account found with this email" });
    }

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await userSnapshot.docs[0].ref.update({ passwordHash });
    await db.collection("otps").doc(email).delete();

    res.json({ success: true, message: "Password reset successful. You can now login with your new password." });
  } catch (err) {
    console.error("resetPassword error:", err);
    res.status(500).json({ error: "Failed to reset password" });
  }
}

/**
 * LOGOUT: Deletes the session token from Firestore.
 */
async function logout(req, res) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];
    if (token) {
      await db.collection("sessions").doc(token).delete();
    }
    res.json({ success: true, message: "Logged out" });
  } catch (err) {
    console.error("logout error:", err);
    res.status(500).json({ error: "Logout failed" });
  }
}

/**
 * GET CURRENT USER: Returns the logged-in user's info (used on app load
 * to restore session state on the frontend).
 */
async function getCurrentUser(req, res) {
  try {
    const userSnapshot = await db.collection("users").where("uid", "==", req.user.uid).get();
    if (userSnapshot.empty) {
      return res.status(404).json({ error: "User not found" });
    }
    const userData = userSnapshot.docs[0].data();
    res.json({
      success: true,
      user: { uid: userData.uid, name: userData.name, email: userData.email, role: userData.role },
    });
  } catch (err) {
    console.error("getCurrentUser error:", err);
    res.status(500).json({ error: "Failed to fetch current user" });
  }
}

module.exports = {
  sendOtp,
  verifyOtpAndRegister,
  loginWithPassword,
  forgotPasswordSendOtp,
  resetPassword,
  logout,
  getCurrentUser,
};
