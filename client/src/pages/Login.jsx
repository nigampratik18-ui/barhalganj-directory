// client/src/pages/Login.jsx
// MAJOR UPDATE: Login is now email + password (fast, no OTP every time).
// "Forgot Password?" link goes to /forgot-password.

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginWithPassword } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please enter your email and password");
      return;
    }
    setLoading(true);
    try {
      const res = await loginWithPassword(email, password);
      login(res.data.user, res.data.token);
      navigate(res.data.user.role === "admin" ? "/admin/dashboard" : "/owner/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-box">
      <h2 style={{ marginTop: 0 }}>Login</h2>

      {error && <p className="error-text">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />

        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />

        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="text-muted" style={{ marginTop: 14, textAlign: "center" }}>
        <Link to="/forgot-password">Forgot Password?</Link>
      </p>
      <p className="text-muted" style={{ marginTop: 6, textAlign: "center" }}>
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}
