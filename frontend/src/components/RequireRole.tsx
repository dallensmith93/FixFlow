import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import type { UserRole } from "@shared";

export function RequireRole({ allow, children }: { allow: UserRole[]; children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === "admin" || allow.includes(user.role)) {
    return <>{children}</>;
  }
  return <Navigate to="/app" replace />;
}
