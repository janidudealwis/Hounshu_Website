import React from "react";
import { Navigate } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";

export default function ProtectedRoute({ children }) {
  const { isAdminLoggedIn, isLoading } = useAdmin();

  // Wait for Supabase to restore the session before deciding whether
  // to bounce the user — otherwise a hard refresh on /admin/dashboard
  // briefly looks logged-out and redirects them to the login page.
  if (isLoading) return null;

  if (!isAdminLoggedIn) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
