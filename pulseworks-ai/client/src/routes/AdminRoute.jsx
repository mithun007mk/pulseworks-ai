import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminRoute({ children }) {
  const { isAdmin, loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">Verifying access...</div>;
  }

  if (!isAdmin) {
    return <Navigate to="/tasks" replace />;
  }

  return children;
}
