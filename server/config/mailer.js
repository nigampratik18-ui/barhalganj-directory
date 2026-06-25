// server/config/mailer.js
// Sets up Nodemailer to send Email OTP messages via Gmail.

const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

/**
 * Sends a 6-digit OTP to the given email address.
 * @param {string} toEmail - recipient's email
 * @param {string} otp - 6-digit OTP code
 */
async function sendOtpEmail(toEmail, otp) {
  const mailOptions = {
    from: `"Barhalganj Directory" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "Barhalganj Directory - Your OTP Code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 400px; margin: auto; border: 1px solid #eee; border-radius: 8px; padding: 24px;">
        <h2 style="color: #1a73e8;">Barhalganj Directory</h2>
        <p>Your OTP code for verification is:</p>
        <h1 style="letter-spacing: 6px; color: #111;">${otp}</h1>
        <p style="color: #777; font-size: 13px;">This code is valid for 10 minutes. If you did not request this, please ignore this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}

module.exports = { sendOtpEmail };
