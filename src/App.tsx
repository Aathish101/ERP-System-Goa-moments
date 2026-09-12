import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Login } from "./components/auth/Login";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { ITDashboard } from "./modules/it/ITDashboard";
import { DepartmentPlaceholder } from "./modules/common/DepartmentPlaceholder";
import { Unauthorized } from "./modules/common/Unauthorized";
import type { Department } from "./types/auth";

// Dynamic Root Redirector based on user's authorized department
const RootRedirect: React.FC = () => {
  const { currentUser, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div style={loadingStyle}>
        <div style={spinnerStyle} />
        <div>Loading Goa Moments ERP...</div>
      </div>
    );
  }

  if (!currentUser || !userProfile) {
    return <Navigate to="/login" replace />;
  }

  const dept = userProfile.department;
  const deptRoutes: Record<Department, string> = {
    IT: "/it",
    Admin: "/admin",
    Business_Development: "/business-development",
    Business_operation: "/business-operation",
    Business_Relation: "/business-relation",
    Financial: "/financial",
  };

  return <Navigate to={deptRoutes[dept] || "/login"} replace />;
};

// Login Route Wrapper to prevent already logged in users from seeing login
const PublicLoginRoute: React.FC = () => {
  const { currentUser, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div style={loadingStyle}>
        <div style={spinnerStyle} />
        <div>Authenticating...</div>
      </div>
    );
  }

  if (currentUser && userProfile) {
    return <RootRedirect />;
  }

  return <Login />;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Access */}
          <Route path="/login" element={<PublicLoginRoute />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* IT Department - Strictly Protected */}
          <Route element={<ProtectedRoute allowedDepartment="IT" />}>
            <Route path="/it" element={<ITDashboard />} />
            <Route path="/it/*" element={<ITDashboard />} />
          </Route>

          {/* Admin Department - Strictly Protected */}
          <Route element={<ProtectedRoute allowedDepartment="Admin" />}>
            <Route
              path="/admin"
              element={<DepartmentPlaceholder department="Admin" title="Administration & HR" />}
            />
            <Route
              path="/admin/*"
              element={<DepartmentPlaceholder department="Admin" title="Administration & HR" />}
            />
          </Route>

          {/* Business Development - Strictly Protected */}
          <Route element={<ProtectedRoute allowedDepartment="Business_Development" />}>
            <Route
              path="/business-development"
              element={<DepartmentPlaceholder department="Business_Development" title="Business Development" />}
            />
            <Route
              path="/business-development/*"
              element={<DepartmentPlaceholder department="Business_Development" title="Business Development" />}
            />
          </Route>

          {/* Business Operation - Strictly Protected */}
          <Route element={<ProtectedRoute allowedDepartment="Business_operation" />}>
            <Route
              path="/business-operation"
              element={<DepartmentPlaceholder department="Business_operation" title="Business Operation" />}
            />
            <Route
              path="/business-operation/*"
              element={<DepartmentPlaceholder department="Business_operation" title="Business Operation" />}
            />
          </Route>

          {/* Business Relation - Strictly Protected */}
          <Route element={<ProtectedRoute allowedDepartment="Business_Relation" />}>
            <Route
              path="/business-relation"
              element={<DepartmentPlaceholder department="Business_Relation" title="Business Relation" />}
            />
            <Route
              path="/business-relation/*"
              element={<DepartmentPlaceholder department="Business_Relation" title="Business Relation" />}
            />
          </Route>

          {/* Financial Department - Strictly Protected */}
          <Route element={<ProtectedRoute allowedDepartment="Financial" />}>
            <Route
              path="/financial"
              element={<DepartmentPlaceholder department="Financial" title="Financial Management" />}
            />
            <Route
              path="/financial/*"
              element={<DepartmentPlaceholder department="Financial" title="Financial Management" />}
            />
          </Route>

          {/* Root Redirect */}
          <Route path="/" element={<RootRedirect />} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

const loadingStyle: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#080504",
  color: "#eadcc5",
  fontFamily: "Inter, system-ui, sans-serif",
  gap: "16px",
};

const spinnerStyle: React.CSSProperties = {
  width: "36px",
  height: "36px",
  border: "3px solid rgba(220, 174, 85, 0.2)",
  borderTop: "3px solid #dcae55",
  borderRadius: "50%",
  animation: "spin 0.8s linear infinite",
};

export default App;
