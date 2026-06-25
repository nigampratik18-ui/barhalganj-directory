// client/src/components/shopOwner/OwnerLayout.jsx
// PHASE 3: Shared sidebar layout for all Shop Owner panel pages.

import { NavLink, Outlet } from "react-router-dom";

export default function OwnerLayout() {
  return (
    <div className="dashboard-layout">
      <div className="sidebar">
        <NavLink to="/owner/dashboard" end className={({ isActive }) => (isActive ? "active" : "")}>
          📊 Dashboard
        </NavLink>
        <NavLink to="/owner/shop" className={({ isActive }) => (isActive ? "active" : "")}>
          🏪 Manage Shop
        </NavLink>
        <NavLink to="/owner/products" className={({ isActive }) => (isActive ? "active" : "")}>
          📦 Manage Products
        </NavLink>
        <NavLink to="/owner/offers" className={({ isActive }) => (isActive ? "active" : "")}>
          🔥 Manage Offers
        </NavLink>
      </div>
      <div className="dashboard-content">
        <Outlet />
      </div>
    </div>
  );
}
