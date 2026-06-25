// client/src/pages/Register.jsx
// MAJOR UPDATE: Registration now also collects a password (set during
// signup). After Email OTP verifies ownership of the email, the account is
// created with this password — used for future logins (email + password).

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { sendOtp, registerWithOtp } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES } from "../data/categoryCatalog";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState(1); // 1 = details form, 2 = OTP entry
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
    shopName: "",
    category: "medical",
    address: "",
  });
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email || !form.mobile || !form.shopName || !form.address) {
      setError("Please fill in all fields");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await sendOtp(form.email);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    setError("");
    if (!otp) {
      setError("Please enter the OTP sent to your email");
      return;
    }
    setLoading(true);
    try {
      const res = await registerWithOtp({ ...form, otp });
      login(res.data.user, res.data.token);
      navigate("/owner/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-box">
      <h2 style={{ marginTop: 0 }}>List Your Shop — Free</h2>
      <p className="text-muted">
        Registration is 100% free. Your shop will go live after a quick admin approval.
      </p>

      {error && <p className="error-text">{error}</p>}

      {step === 1 ? (
        <form onSubmit={handleSendOtp}>
          <label>Your Name</label>
          <input name="name" value={form.name} onChange={handleChange} placeholder="Ramesh Sharma" />

          <label>Email</label>
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />

          <label>Mobile Number</label>
          <input name="mobile" value={form.mobile} onChange={handleChange} placeholder="9876543210" />

          <label>Create Password</label>
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="At least 6 characters" />

          <label>Confirm Password</label>
          <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Re-enter password" />

          <label>Shop Name</label>
          <input name="shopName" value={form.shopName} onChange={handleChange} placeholder="Sharma Medical Store" />

          <label>Category</label>
          <select name="category" value={form.category} onChange={handleChange}>
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>
            ))}
          </select>

          <label>Shop Address</label>
          <input name="address" value={form.address} onChange={handleChange} placeholder="Main Market, Barhalganj" />

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify}>
          <p className="text-muted">Enter the 6-digit OTP sent to <strong>{form.email}</strong></p>
          <label>OTP</label>
          <input value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} placeholder="123456" />
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Verifying..." : "Verify & Create Account"}
          </button>
          <button type="button" onClick={() => setStep(1)} className="btn btn-outline btn-block" style={{ marginTop: 8 }}>
            Back
          </button>
        </form>
      )}

      <p className="text-muted" style={{ marginTop: 16, textAlign: "center" }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
