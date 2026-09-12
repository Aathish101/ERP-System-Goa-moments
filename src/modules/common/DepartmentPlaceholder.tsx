import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { Department } from "../../types/auth";

interface DepartmentPlaceholderProps {
  department: Department;
  title: string;
}

export const DepartmentPlaceholder: React.FC<DepartmentPlaceholderProps> = ({
  department,
  title,
}) => {
  const { userProfile, logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.brand}>
          <strong>GOA MOMENTS</strong>
          <span style={styles.badge}>{department}</span>
        </div>
        <div style={styles.userSection}>
          <span>{userProfile?.email}</span>
          <button onClick={handleSignOut} style={styles.logoutBtn}>
            Sign Out
          </button>
        </div>
      </header>

      <main style={styles.content}>
        <div style={styles.card}>
          <h1>{title} Dashboard</h1>
          <p>
            Welcome to the <strong>{department}</strong> workspace.
          </p>
          <div style={styles.statusBox}>
            <div>Department Role: <code>{userProfile?.department}</code></div>
            <div>Access Status: <span style={{ color: "#10b981" }}>Authorized & Isolated</span></div>
          </div>
        </div>
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#080504",
    color: "#eadcc5",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  header: {
    height: "64px",
    backgroundColor: "#150a07",
    borderBottom: "1px solid #3b2412",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 24px",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "14px",
    color: "#f3e8d2",
  },
  badge: {
    backgroundColor: "#2b170e",
    color: "#e7c477",
    border: "1px solid #9b6c2e",
    padding: "2px 8px",
    borderRadius: "4px",
    fontSize: "11px",
    fontWeight: 700,
  },
  userSection: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    fontSize: "12px",
    color: "#a48e78",
  },
  logoutBtn: {
    padding: "6px 12px",
    backgroundColor: "#2b170e",
    border: "1px solid #3b2412",
    color: "#eadcc5",
    borderRadius: "6px",
    cursor: "pointer",
  },
  content: {
    padding: "40px 24px",
    maxWidth: "800px",
    margin: "0 auto",
  },
  card: {
    backgroundColor: "#150a07",
    border: "1px solid #3b2412",
    borderRadius: "12px",
    padding: "32px",
  },
  statusBox: {
    marginTop: "20px",
    padding: "16px",
    backgroundColor: "#0c0604",
    borderRadius: "8px",
    border: "1px solid #2b170e",
    fontSize: "13px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
};
