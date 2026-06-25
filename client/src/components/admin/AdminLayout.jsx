// client/src/components/admin/AdminLayout.jsx
// PHASE 5: Shared sidebar layout for all Admin Panel pages.

import { NavLink, Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="dashboard-layout">
      <div className="sidebar">
        <NavLink to="/admin/dashboard" end className={({ isActive }) => (isActive ? "active" : "")}>
          📊 Analytics
        </NavLink>
        <NavLink to="/admin/approvals" className={({ isActive }) => (isActive ? "active" : "")}>
          ✅ Shop Approvals
        </NavLink>
        <NavLink to="/admin/shops" className={({ isActive }) => (isActive ? "active" : "")}>
          🏪 All Shops
        </NavLink>
        <NavLink to="/admin/users" className={({ isActive }) => (isActive ? "active" : "")}>
          👤 Shop Owners
        </NavLink>
      </div>
      <div className="dashboard-content">
        <Outlet />
      </div>
    </div>
  );
}
