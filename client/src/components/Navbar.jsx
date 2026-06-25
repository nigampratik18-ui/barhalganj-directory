// client/src/components/Navbar.jsx
// PHASE 5: Adds Admin Panel link for logged-in admins.

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { logout as logoutApi } from "../services/api";

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logoutApi();
    } catch {
      // even if the API call fails, clear local session anyway
    }
    logoutUser();
    navigate("/");
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">📍 Barhalganj Directory</Link>
        <div className="navbar-links">
          <Link to="/shops">All Shops</Link>
          {!user && <Link to="/login">Login</Link>}
          {!user && <Link to="/register" className="btn btn-primary">List Your Shop</Link>}
          {user?.role === "shopOwner" && <Link to="/owner/dashboard">Dashboard</Link>}
          {user?.role === "admin" && <Link to="/admin/dashboard">Admin Panel</Link>}
          {user && <button onClick={handleLogout}>Logout</button>}
        </div>
      </div>
    </nav>
  );
}
