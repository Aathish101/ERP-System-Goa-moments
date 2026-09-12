import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { VALID_DEPARTMENTS, type Department } from "../../types/auth";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../lib/firebase";
import { seedClientITUserDoc } from "../../lib/auth";

export const Login: React.FC = () => {
  const { login, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState<string>("it.admin@goamoments.com");
  const [password, setPassword] = useState<string>("ITAdmin@2026!");
  const [department, setDepartment] = useState<Department>("IT");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [devSeedNotice, setDevSeedNotice] = useState<string | null>(null);

  // Return url if redirected by ProtectedRoute
  const from = (location.state as any)?.from?.pathname;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();
    setIsSubmitting(true);

    try {
      const profile = await login(email.trim(), password, department);

      // Route mapping by department
      if (profile.department === "IT") {
        navigate(from || "/it", { replace: true });
      } else if (profile.department === "Admin") {
        navigate(from || "/admin", { replace: true });
      } else if (profile.department === "Business_Development") {
        navigate(from || "/business-development", { replace: true });
      } else if (profile.department === "Business_operation") {
        navigate(from || "/business-operation", { replace: true });
      } else if (profile.department === "Business_Relation") {
        navigate(from || "/business-relation", { replace: true });
      } else if (profile.department === "Financial") {
        navigate(from || "/financial", { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    } catch (err: any) {
      setLocalError(err.message || "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper to pre-populate IT test credentials
  const fillCredentials = (type: "admin" | "support") => {
    if (type === "admin") {
      setEmail("it.admin@goamoments.com");
      setPassword("ITAdmin@2026!");
    } else {
      setEmail("it.support@goamoments.com");
      setPassword("ITSupport@2026!");
    }
    setDepartment("IT");
    setLocalError(null);
    clearError();
  };

  // Quick client-side bootstrap helper if running with active Firebase credentials
  const handleCreateTestITUser = async () => {
    setIsSubmitting(true);
    setDevSeedNotice(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, "it.admin@goamoments.com", "ITAdmin@2026!");
      await seedClientITUserDoc(cred.user.uid, "it.admin@goamoments.com", "IT Administrator");
      setDevSeedNotice("Success: Created it.admin@goamoments.com with 'IT' department in Firebase!");
    } catch (err: any) {
      if (err.code === "auth/email-already-in-use") {
        setDevSeedNotice("User it.admin@goamoments.com already exists in Firebase Auth.");
      } else {
        setDevSeedNotice(`Bootstrap info: ${err.message}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeError = localError || error;

  return (
    <div style={styles.container}>
      {/* Background ambient glow */}
      <div style={styles.glow} />

      <div style={styles.card}>
        {/* Header Branding */}
        <div style={styles.header}>
          <div style={styles.brandIcon}>GM</div>
          <div>
            <h1 style={styles.title}>GOA MOMENTS</h1>
            <span style={styles.subtitle}>Enterprise Resource Planning (ERP)</span>
          </div>
        </div>

        <div style={styles.roleBanner}>
          <span style={styles.roleTag}>RBAC PORTAL</span>
          <span style={styles.portalDesc}>Role & Department Isolated Access</span>
        </div>

        {/* Error Notification Alert */}
        {activeError && (
          <div
            style={{
              ...styles.alert,
              ...(activeError === "Invalid Domain/Department Access"
                ? styles.alertDepartmentError
                : styles.alertUserError),
            }}
          >
            <div style={styles.alertIcon}>⚠</div>
            <div>
              <div style={styles.alertTitle}>Access Denied</div>
              <div style={styles.alertMessage}>{activeError}</div>
            </div>
          </div>
        )}

        {devSeedNotice && (
          <div style={styles.infoBanner}>
            <span>ℹ</span> {devSeedNotice}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Department Selection */}
          <div style={styles.formGroup}>
            <label style={styles.label}>
              Assigned Department <span style={styles.required}>*</span>
            </label>
            <select
              style={styles.select}
              value={department}
              onChange={(e) => setDepartment(e.target.value as Department)}
              required
            >
              {VALID_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept} style={styles.option}>
                  {dept === "IT" ? "IT (Information Technology)" : dept.replace(/_/g, " ")}
                </option>
              ))}
            </select>
            <span style={styles.hint}>
              Session is strictly validated against Firestore user records.
            </span>
          </div>

          {/* Email Input */}
          <div style={styles.formGroup}>
            <label style={styles.label}>
              Email Address <span style={styles.required}>*</span>
            </label>
            <input
              type="email"
              style={styles.input}
              placeholder="user@goamoments.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          {/* Password Input */}
          <div style={styles.formGroup}>
            <label style={styles.label}>
              Password <span style={styles.required}>*</span>
            </label>
            <input
              type="password"
              style={styles.input}
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              ...styles.submitButton,
              opacity: isSubmitting ? 0.7 : 1,
              cursor: isSubmitting ? "not-allowed" : "pointer",
            }}
          >
            {isSubmitting ? "Verifying Credentials & Department..." : "Sign In to Department"}
          </button>
        </form>

        {/* Quick Test Helper for Developers */}
        <div style={styles.devSection}>
          <div style={styles.devHeader}>
            <span style={styles.devTitle}>Developer Quick Test</span>
          </div>
          <p style={styles.devDesc}>
            Seed test accounts are only provisioned for <strong>IT</strong> department.
          </p>
          <div style={styles.quickButtonGroup}>
            <button
              type="button"
              onClick={() => fillCredentials("admin")}
              style={styles.chipButton}
            >
              Fill IT Admin
            </button>
            <button
              type="button"
              onClick={() => fillCredentials("support")}
              style={styles.chipButton}
            >
              Fill IT Support
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("it.admin@goamoments.com");
                setPassword("ITAdmin@2026!");
                setDepartment("Financial"); // Trigger Department Mismatch error!
              }}
              style={{ ...styles.chipButton, borderColor: "#b83232", color: "#fca5a5" }}
              title="Test Invalid Domain/Department Access"
            >
              Simulate Dept Mismatch
            </button>
          </div>

          <div style={{ marginTop: "12px", textAlign: "center" }}>
            <button
              type="button"
              onClick={handleCreateTestITUser}
              style={styles.clientSeedLink}
            >
              ⚡ Bootstrap IT Admin Account in Firebase (Client SDK)
            </button>
          </div>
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
    padding: "20px",
    position: "relative",
    overflow: "hidden",
    fontFamily: "Inter, system-ui, -apple-system, sans-serif",
  },
  glow: {
    position: "absolute",
    width: "600px",
    height: "600px",
    background: "radial-gradient(circle, rgba(220, 174, 85, 0.12) 0%, rgba(8, 5, 4, 0) 70%)",
    pointerEvents: "none",
  },
  card: {
    width: "100%",
    maxWidth: "480px",
    backgroundColor: "rgba(21, 10, 7, 0.85)",
    backdropFilter: "blur(16px)",
    borderRadius: "16px",
    border: "1px solid #3b2412",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(220, 174, 85, 0.15)",
    padding: "36px 32px",
    zIndex: 1,
    color: "#eadcc5",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    marginBottom: "20px",
  },
  brandIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #2b170e 0%, #150a07 100%)",
    border: "1px solid #9b6c2e",
    color: "#e7c477",
    display: "grid",
    placeItems: "center",
    fontWeight: 800,
    fontSize: "18px",
    letterSpacing: "1px",
  },
  title: {
    margin: 0,
    fontSize: "20px",
    fontWeight: 800,
    color: "#f3e8d2",
    letterSpacing: "1.5px",
  },
  subtitle: {
    fontSize: "12px",
    color: "#a48e78",
    letterSpacing: "0.5px",
    fontWeight: 500,
  },
  roleBanner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(43, 23, 14, 0.6)",
    padding: "8px 14px",
    borderRadius: "8px",
    border: "1px solid #3b2412",
    marginBottom: "24px",
  },
  roleTag: {
    fontSize: "10px",
    fontWeight: 700,
    color: "#e7c477",
    letterSpacing: "1px",
    backgroundColor: "#150a07",
    padding: "3px 8px",
    borderRadius: "4px",
    border: "1px solid #9b6c2e",
  },
  portalDesc: {
    fontSize: "11px",
    color: "#a48e78",
  },
  alert: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    padding: "14px 16px",
    borderRadius: "10px",
    marginBottom: "20px",
    animation: "fadeIn 0.2s ease-in-out",
  },
  alertUserError: {
    backgroundColor: "rgba(185, 28, 28, 0.15)",
    border: "1px solid rgba(239, 68, 68, 0.4)",
    color: "#fca5a5",
  },
  alertDepartmentError: {
    backgroundColor: "rgba(217, 119, 6, 0.15)",
    border: "1px solid rgba(245, 158, 11, 0.5)",
    color: "#fcd34d",
  },
  alertIcon: {
    fontSize: "18px",
  },
  alertTitle: {
    fontWeight: 700,
    fontSize: "13px",
    marginBottom: "2px",
  },
  alertMessage: {
    fontSize: "12px",
    opacity: 0.95,
  },
  infoBanner: {
    backgroundColor: "rgba(37, 99, 235, 0.15)",
    border: "1px solid rgba(96, 165, 250, 0.4)",
    color: "#93c5fd",
    padding: "10px 14px",
    borderRadius: "8px",
    fontSize: "12px",
    marginBottom: "18px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "12px",
    fontWeight: 600,
    color: "#d5c3aa",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  required: {
    color: "#ef4444",
  },
  select: {
    width: "100%",
    padding: "11px 14px",
    backgroundColor: "#150a07",
    color: "#f3e8d2",
    border: "1px solid #3b2412",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
    cursor: "pointer",
    boxSizing: "border-box",
  },
  option: {
    backgroundColor: "#150a07",
    color: "#eadcc5",
  },
  input: {
    width: "100%",
    padding: "11px 14px",
    backgroundColor: "#150a07",
    color: "#f3e8d2",
    border: "1px solid #3b2412",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  },
  hint: {
    fontSize: "11px",
    color: "#856e58",
    marginTop: "2px",
  },
  submitButton: {
    marginTop: "6px",
    padding: "13px",
    borderRadius: "8px",
    border: "1px solid #dcae55",
    background: "linear-gradient(180deg, #b88628 0%, #875c13 100%)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "14px",
    letterSpacing: "0.5px",
    transition: "all 0.2s ease",
    boxShadow: "0 4px 12px rgba(184, 134, 40, 0.25)",
  },
  devSection: {
    marginTop: "28px",
    paddingTop: "20px",
    borderTop: "1px solid #2b170e",
  },
  devHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "6px",
  },
  devTitle: {
    fontSize: "11px",
    fontWeight: 700,
    color: "#9b6c2e",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },
  devDesc: {
    margin: "0 0 12px 0",
    fontSize: "12px",
    color: "#856e58",
    lineHeight: "1.4",
  },
  quickButtonGroup: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },
  chipButton: {
    backgroundColor: "#150a07",
    border: "1px solid #3b2412",
    color: "#dcae55",
    padding: "6px 12px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: 600,
    cursor: "pointer",
  },
  clientSeedLink: {
    background: "none",
    border: "none",
    color: "#e7c477",
    fontSize: "11px",
    textDecoration: "underline",
    cursor: "pointer",
    padding: "4px",
  },
};
