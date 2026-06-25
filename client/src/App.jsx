// client/src/App.jsx
// Admin Panel routes (Analytics, Shop Approvals, All Shops, Shop Owners)
// protected with requireRole="admin". MAJOR UPDATE: Added /forgot-password
// route for the email+password auth flow.

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import OwnerLayout from "./components/shopOwner/OwnerLayout";
import AdminLayout from "./components/admin/AdminLayout";

import Home from "./pages/Home";
import ShopListing from "./pages/ShopListing";
import ShopDetails from "./pages/ShopDetails";
import Register from "./pages/Register";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";

import Dashboard from "./pages/ShopOwner/Dashboard";
import ManageShop from "./pages/ShopOwner/ManageShop";
import ManageProducts from "./pages/ShopOwner/ManageProducts";
import ManageOffers from "./pages/ShopOwner/ManageOffers";

import AdminAnalytics from "./pages/Admin/AdminAnalytics";
import ShopApprovals from "./pages/Admin/ShopApprovals";
import AllShopsAdmin from "./pages/Admin/AllShopsAdmin";
import UserManagement from "./pages/Admin/UserManagement";

import "./styles/global.css";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Public website */}
          <Route path="/" element={<Home />} />
          <Route path="/shops" element={<ShopListing />} />
          <Route path="/shops/:shopId" element={<ShopDetails />} />

          {/* Auth */}
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Shop Owner Panel — protected, shares a sidebar layout */}
          <Route
            path="/owner"
            element={
              <ProtectedRoute>
                <OwnerLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="shop" element={<ManageShop />} />
            <Route path="products" element={<ManageProducts />} />
            <Route path="offers" element={<ManageOffers />} />
          </Route>

          {/* Admin Panel — protected, admin role only */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminAnalytics />} />
            <Route path="approvals" element={<ShopApprovals />} />
            <Route path="shops" element={<AllShopsAdmin />} />
            <Route path="users" element={<UserManagement />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
