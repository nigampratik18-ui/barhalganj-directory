// client/src/components/ProtectedRoute.jsx
// PHASE 5 UPDATE: Added an optional `requireRole` prop so this same
// component can guard Admin Panel routes (requireRole="admin") in addition
// to the Shop Owner Panel routes.

import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, requireRole }) {
  const { user, loading } = useAuth();

  if (loading) return <p style={{ textAlign: "center", marginTop: 60 }}>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (requireRole && user.role !== requireRole) return <Navigate to="/" replace />;

  return children;
}
