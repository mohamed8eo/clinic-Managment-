import { Navigate } from "react-router-dom";
import { storage } from "@/lib/storage";

interface GuestGuardProps {
  children: React.ReactNode;
}

export function GuestGuard({ children }: GuestGuardProps) {
  const isAuthenticated = storage.isAuthenticated();
  const user = storage.getUser();

  const params = new URLSearchParams(window.location.search);
  const hasTokenInUrl = params.has("token");

  if (hasTokenInUrl) {
    return <>{children}</>;
  }

  if (isAuthenticated && user) {
    if (user.role === "doctor") {
      return <Navigate to="/doctor" replace />;
    }
    if (user.role === "patient") {
      return <Navigate to="/patient" replace />;
    }
  }

  return <>{children}</>;
}
