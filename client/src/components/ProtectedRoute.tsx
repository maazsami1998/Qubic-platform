// src/components/ProtectedRoute.tsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

type Props = {
  element: React.ReactElement;
  requireRole?: string | string[];
};

export default function ProtectedRoute({ element, requireRole }: Props) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    // show nothing or a loading indicator while we attempt silent refresh
    return <div className="p-6 text-center">Loading...</div>;
  }

  if (!user) return <Navigate to="/login" replace />;

  if (requireRole) {
  const roles = Array.isArray(requireRole) ? requireRole : [requireRole];
  if (!user.role || !roles.includes(user.role)) {
    // role-based fallback redirect
    switch (user.role) {
      case "superadmin":
        return <Navigate to="/super-admin" replace />;
      case "admin":
        return <Navigate to="/community-lead" replace />;
      case "ambassador":
        return <Navigate to="/dashboard" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }
}

  return element;
}
