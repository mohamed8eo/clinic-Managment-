import { Navigate, useLocation } from "react-router-dom";
import { storage } from "@/lib/storage";

interface AuthGuardProps {
  children: React.ReactNode;
  requiredRole?: "patient" | "doctor";
}

export function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const location = useLocation();
  const isAuthenticated = storage.isAuthenticated();
  const user = storage.getUser();

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/auth?mode=signin" state={{ from: location }} replace />;
  }

  // If role is required and doesn't match, redirect to appropriate page
  if (requiredRole && user?.role !== requiredRole) {
    // If user is doctor but trying to access patient routes, go to doctor
    if (user?.role === "doctor") {
      return <Navigate to="/doctor" replace />;
    }
    // If user is patient but trying to access doctor routes, go to patient
    if (user?.role === "patient") {
      return <Navigate to="/patient" replace />;
    }
    // Otherwise redirect to login
    return <Navigate to="/auth?mode=signin" replace />;
  }

  return <>{children}</>;
}

