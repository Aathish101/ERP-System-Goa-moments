import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export const Unauthorized: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { userProfile, logout } = useAuth();

  const attemptedPath = searchParams.get("attempted") || "Unknown Route";
  const userDept = userProfile?.department || searchParams.get("department") || "Unknown";

  const getDashboardRoute = (dept: string) => {
    switch (dept) {
      case "IT":
        return "/it";
      case "Admin":
        return "/admin";
      case "Business_Development":
        return "/business-development";
      case "Business_operation":
        return "/business-operation";
      case "Business_Relation":
        return "/business-relation";
      case "Financial":
        return "/financial";
      default:
        return "/login";
    }
  };

  const handleReturn = () => {
    navigate(getDashboardRoute(userDept), { replace: true });
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.iconCircle}>⛔</div>
        <h1 style={styles.title}>Cross-Department Access Blocked</h1>
        <div style={styles.badge}>Strict RBAC Enforcement</div>

        <p style={styles.description}>
          You are authenticated with department credentials for <strong>{userDept}</strong>.
          You do not have authorization to view or access resources at:
        </p>

        <div style={styles.pathBox}>
          <code>{attemptedPath}</code>
        </div>

        <div style={styles.infoNote}>
          Department data in Goamoments-ERP is strictly isolated. Attempted cross-department access
          has been intercepted and denied.
        </div>

        <div style={styles.actionGroup}>
          <button onClick={handleReturn} style={styles.primaryBtn}>
            Return to {userDept} Dashboard →
          </button>
          <button onClick={handleSignOut} style={styles.secondaryBtn}>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#080504",
    padding: "24px",
    fontFamily: "Inter, system-ui, sans-serif",
    color: "#eadcc5",
  },
  card: {
    maxWidth: "520px",
    width: "100%",
    backgroundColor: "rgba(21, 10, 7, 0.9)",
    border: "1px solid #7f1d1d",
    borderRadius: "16px",
    padding: "40px 32px",
    textAlign: "center",
    boxShadow: "0 20px 40px rgba(0, 0, 0, 0.7), 0 0 20px rgba(185, 28, 28, 0.2)",
  },
  iconCircle: {
    fontSize: "36px",
    marginBottom: "12px",
  },
  title: {
    fontSize: "22px",
    fontWeight: 800,
    color: "#f87171",
    margin: "0 0 12px 0",
  },
  badge: {
    display: "inline-block",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "1px",
    textTransform: "uppercase",
    backgroundColor: "rgba(185, 28, 28, 0.2)",
    color: "#fca5a5",
    border: "1px solid rgba(239, 68, 68, 0.4)",
    padding: "4px 10px",
    borderRadius: "20px",
    marginBottom: "20px",
  },
  description: {
    fontSize: "14px",
    color: "#cbb39c",
    lineHeight: "1.6",
    margin: "0 0 14px 0",
  },
  pathBox: {
    backgroundColor: "#0c0604",
    border: "1px solid #3b2412",
    borderRadius: "8px",
    padding: "10px 14px",
    marginBottom: "20px",
    color: "#e7c477",
    fontFamily: "monospace",
    fontSize: "13px",
    wordBreak: "break-all",
  },
  infoNote: {
    fontSize: "12px",
    color: "#856e58",
    lineHeight: "1.5",
    marginBottom: "28px",
  },
  actionGroup: {
    display: "flex",
    gap: "12px",
    justifyContent: "center",
  },
  primaryBtn: {
    padding: "11px 20px",
    borderRadius: "8px",
    border: "1px solid #dcae55",
    background: "linear-gradient(180deg, #b88628 0%, #875c13 100%)",
    color: "#fff",
    fontWeight: 700,
    fontSize: "13px",
    cursor: "pointer",
  },
  secondaryBtn: {
    padding: "11px 20px",
    borderRadius: "8px",
    border: "1px solid #3b2412",
    backgroundColor: "#150a07",
    color: "#eadcc5",
    fontWeight: 600,
    fontSize: "13px",
    cursor: "pointer",
  },
};
