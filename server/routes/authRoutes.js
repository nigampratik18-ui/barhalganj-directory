// server/routes/authRoutes.js
// MAJOR UPDATE: Login is now email + password. Email OTP is still used for
// registration verification and the Forgot Password flow.

const express = require("express");
const router = express.Router();
const {
  sendOtp,
  verifyOtpAndRegister,
  loginWithPassword,
  forgotPasswordSendOtp,
  resetPassword,
  logout,
  getCurrentUser,
} = require("../controllers/authController");
const { verifyAuth } = require("../middleware/authMiddleware");

// Registration: Step 1 send OTP, Step 2 verify OTP + create account (with password) + shop
router.post("/send-otp", sendOtp);
router.post("/register", verifyOtpAndRegister);

// Login: email + password (no OTP needed)
router.post("/login", loginWithPassword);

// Forgot Password: Step 1 send OTP, Step 2 verify OTP + set new password
router.post("/forgot-password/send-otp", forgotPasswordSendOtp);
router.post("/forgot-password/reset", resetPassword);

// Logout
router.post("/logout", logout);

// Get currently logged-in user
router.get("/me", verifyAuth, getCurrentUser);

module.exports = router;
