// server/utils/otpHelper.js
// PHASE 2: Helper functions to generate OTPs and check expiry.

/**
 * Generates a random 6-digit OTP as a string (e.g. "493210")
 */
function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Returns a Date object set 10 minutes from now (OTP expiry time)
 */
function getOtpExpiry() {
  return new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
}

/**
 * Checks if a given expiry Date (or ISO string) has already passed
 */
function isOtpExpired(expiryDate) {
  return new Date() > new Date(expiryDate);
}

module.exports = { generateOtp, getOtpExpiry, isOtpExpired };
