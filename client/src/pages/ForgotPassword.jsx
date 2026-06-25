// client/src/pages/ForgotPassword.jsx
// MAJOR UPDATE: 3-step Forgot Password flow:
//   1. Enter email -> send OTP
//   2. Enter OTP (verified together with new password in step 3 on backend)
//   3. Enter new password + confirm -> reset

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { forgotPasswordSendOtp, resetPassword } from "../services/api";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 = email, 2 = otp + new password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSendOtp(e) {
    e.preventDefault();
    setError("");
    if (!email) {
      setError("Please enter your email");
      return;
    }
    setLoading(true);
    try {
      await forgotPasswordSendOtp(email);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e) {
    e.preventDefault();
    setError("");
    if (!otp || !newPassword || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email, otp, newPassword);
      setMessage("Password reset successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-box">
      <h2 style={{ marginTop: 0 }}>Forgot Password</h2>

      {error && <p className="error-text">{error}</p>}
      {message && <p className="success-text">{message}</p>}

      {step === 1 ? (
        <form onSubmit={handleSendOtp}>
          <p className="text-muted">Enter your account email — we'll send a 6-digit OTP to confirm it's you.</p>
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleReset}>
          <p className="text-muted">Enter the OTP sent to <strong>{email}</strong>, then set a new password.</p>
          <label>OTP</label>
          <input value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} placeholder="123456" />

          <label>New Password</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 6 characters" />

          <label>Confirm New Password</label>
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter new password" />

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </button>
          <button type="button" onClick={() => setStep(1)} className="btn btn-outline btn-block" style={{ marginTop: 8 }}>
            Back
          </button>
        </form>
      )}

      <p className="text-muted" style={{ marginTop: 16, textAlign: "center" }}>
        <Link to="/login">Back to Login</Link>
      </p>
    </div>
  );
}
