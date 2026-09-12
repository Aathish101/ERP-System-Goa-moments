import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { Department } from "../../types/auth";

interface ProtectedRouteProps {
  allowedDepartment?: Department | Department[];
  children?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedDepartment,
  children,
}) => {
  const { currentUser, userProfile, loading } = useAuth();
  const location = useLocation();

  // 1. Display ERP loading state while checking Firebase Auth and Firestore role
  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner} />
        <div style={styles.loadingText}>Verifying ERP Access Permissions...</div>
      </div>
    );
  }

  // 2. If unauthenticated, redirect to Login preserving origin path
  if (!currentUser || !userProfile) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Strict Department Authorization Check
  if (allowedDepartment) {
    const allowed = Array.isArray(allowedDepartment)
      ? allowedDepartment
      : [allowedDepartment];

    const hasAccess = allowed.includes(userProfile.department);

    if (!hasAccess) {
      // User is authenticated, but trying to navigate across department boundaries!
      // Strict isolation: redirect to unauthorized screen with context
      return (
        <Navigate
          to={`/unauthorized?attempted=${encodeURIComponent(location.pathname)}&department=${userProfile.department}`}
          replace
        />
      );
    }
  }

  // 4. Access authorized
  return children ? <>{children}</> : <Outlet />;
};

const styles: Record<string, React.CSSProperties> = {
  loadingContainer: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#080504",
    color: "#eadcc5",
    fontFamily: "Inter, system-ui, sans-serif",
    gap: "16px",
  },
  spinner: {
    width: "42px",
    height: "42px",
    border: "3px solid rgba(220, 174, 85, 0.2)",
    borderTop: "3px solid #dcae55",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  loadingText: {
    fontSize: "13px",
    color: "#a48e78",
    letterSpacing: "0.5px",
  },
};
