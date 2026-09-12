import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const navItems = [
  "User Management",
  "Access & Permissions",
  "System Management",
  "Issue / Bug Tracking",
  "Support Tickets",
  "Database Management",
  "Backup Management",
  "Security",
  "System Logs",
  "Technical Settings",
];

const cards = [
  { label: "Active Users", value: "128", icon: "👥", change: "+4 this week" },
  { label: "Open Tickets", value: "14", icon: "🎫", change: "3 high priority" },
  { label: "System Status", value: "99.9%", icon: "⚡", change: "Operational" },
  { label: "Security Alerts", value: "3", icon: "🛡", change: "All mitigated" },
];

export const ITDashboard: React.FC = () => {
  const { userProfile, currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<string>("Dashboard");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const handleSignOut = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const filteredNav = navItems.filter((item) =>
    item.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={styles.appLayout}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <div style={styles.brandMark}>GM</div>
          <div>
            <div style={styles.brandTitle}>GOA MOMENTS</div>
            <div style={styles.brandSub}>IT DEPARTMENT</div>
          </div>
        </div>

        <div style={styles.roleHeader}>
          <span style={styles.roleTag}>RBAC: IT DOMAIN</span>
        </div>

        <nav style={styles.navMenu}>
          <button
            onClick={() => setActiveTab("Dashboard")}
            style={{
              ...styles.navButton,
              ...(activeTab === "Dashboard" ? styles.navButtonActive : {}),
            }}
          >
            <span style={styles.navIcon}>⌂</span> Dashboard
          </button>

          {navItems.map((item, idx) => (
            <button
              key={item}
              onClick={() => setActiveTab(item)}
              style={{
                ...styles.navButton,
                ...(activeTab === item ? styles.navButtonActive : {}),
              }}
            >
              <span style={styles.navIcon}>
                {["◇", "▣", "↻", "▤", "✓", "%", "⇢", "▥", "⚙", "●"][idx % 10]}
              </span>
              {item}
            </button>
          ))}
        </nav>

        {/* Cross Department Simulation Trigger */}
        <div style={styles.sidebarFooter}>
          <div style={styles.testLabel}>TEST RBAC ISOLATION:</div>
          <div style={styles.testBtnGroup}>
            <button
              onClick={() => navigate("/financial")}
              style={styles.testBtn}
              title="Attempt to access /financial"
            >
              Go to /financial
            </button>
            <button
              onClick={() => navigate("/admin")}
              style={styles.testBtn}
              title="Attempt to access /admin"
            >
              Go to /admin
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={styles.mainWrapper}>
        {/* Topbar */}
        <header style={styles.topbar}>
          <div style={styles.crumb}>
            <span style={styles.crumbDept}>IT DEPARTMENT</span>
            <span style={styles.crumbDivider}>/</span>
            <span style={styles.crumbCurrent}>{activeTab}</span>
          </div>

          <div style={styles.userSection}>
            <div style={styles.userInfo}>
              <span style={styles.userName}>
                {userProfile?.displayName || userProfile?.email || currentUser?.email || "IT User"}
              </span>
              <span style={styles.userRole}>
                {userProfile?.role || "System Administrator"} • <strong>{userProfile?.department}</strong>
              </span>
            </div>
            <div style={styles.avatar}>IT</div>
            <button onClick={handleSignOut} style={styles.logoutButton}>
              Sign Out
            </button>
          </div>
        </header>

        {/* Content Body */}
        <main style={styles.content}>
          {activeTab === "Dashboard" ? (
            <div>
              {/* Page Title */}
              <div style={styles.pageHead}>
                <div>
                  <h1 style={styles.heading}>IT Infrastructure & Operations</h1>
                  <p style={styles.subheading}>
                    Technical and system support management for Goa Moments ERP.
                  </p>
                </div>
                <button
                  style={styles.primaryBtn}
                  onClick={() => setActiveTab("User Management")}
                >
                  Manage Users →
                </button>
              </div>

              {/* Metric Cards */}
              <div style={styles.cardGrid}>
                {cards.map((c) => (
                  <div key={c.label} style={styles.card}>
                    <div style={styles.cardIcon}>{c.icon}</div>
                    <div>
                      <div style={styles.cardLabel}>{c.label}</div>
                      <div style={styles.cardValue}>{c.value}</div>
                      <div style={styles.cardSub}>{c.change}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Activity Panels */}
              <div style={styles.panelsGrid}>
                <div style={styles.panel}>
                  <h3 style={styles.panelTitle}>Active IT Subsystems</h3>
                  <p style={styles.panelDesc}>Core services monitored in real-time.</p>
                  <div style={styles.statusRow}>
                    <span style={styles.statusDotGreen} />
                    <span>Firebase Auth & Session Management</span>
                    <span style={styles.badgeSuccess}>Normal</span>
                  </div>
                  <div style={styles.statusRow}>
                    <span style={styles.statusDotGreen} />
                    <span>Firestore Document Store & Indexes</span>
                    <span style={styles.badgeSuccess}>Normal</span>
                  </div>
                  <div style={styles.statusRow}>
                    <span style={styles.statusDotGreen} />
                    <span>Department RBAC Policy Engine</span>
                    <span style={styles.badgeSuccess}>Active</span>
                  </div>
                </div>

                <div style={styles.panel}>
                  <h3 style={styles.panelTitle}>Current Session Security</h3>
                  <p style={styles.panelDesc}>Authenticated session details.</p>
                  <div style={styles.infoRow}>
                    <span style={styles.infoKey}>User UID:</span>
                    <code style={styles.infoVal}>{currentUser?.uid || "N/A"}</code>
                  </div>
                  <div style={styles.infoRow}>
                    <span style={styles.infoKey}>Firestore Department:</span>
                    <span style={styles.badgeDept}>{userProfile?.department || "IT"}</span>
                  </div>
                  <div style={styles.infoRow}>
                    <span style={styles.infoKey}>Access Level:</span>
                    <span style={styles.infoVal}>Restricted to IT module</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Submodule View */
            <div>
              <div style={styles.pageHead}>
                <div>
                  <h1 style={styles.heading}>{activeTab}</h1>
                  <p style={styles.subheading}>Management operations for {activeTab.toLowerCase()}.</p>
                </div>
                <button
                  style={styles.primaryBtn}
                  onClick={() => alert(`Trigger action: ${activeTab}`)}
                >
                  ＋ Add New Record
                </button>
              </div>

              <div style={styles.toolbar}>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={`Search ${activeTab.toLowerCase()}...`}
                  style={styles.searchInput}
                />
                <button style={styles.secondaryBtn}>Filter</button>
                <button style={styles.secondaryBtn}>Export</button>
              </div>

              <div style={styles.tablePanel}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Resource</th>
                      <th style={styles.th}>Category</th>
                      <th style={styles.th}>Status</th>
                      <th style={styles.th}>Assigned Team</th>
                      <th style={styles.th}>Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredNav.length > 0 ? (
                      filteredNav.map((n, i) => (
                        <tr key={n} style={styles.tr}>
                          <td style={styles.td}>
                            <strong>{n}</strong>
                          </td>
                          <td style={styles.td}>IT Core Management</td>
                          <td style={styles.td}>
                            <span style={i % 2 ? styles.badgePending : styles.badgeSuccess}>
                              {i % 2 ? "Pending Review" : "Active"}
                            </span>
                          </td>
                          <td style={styles.td}>IT Administration</td>
                          <td style={styles.td}>Just now</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} style={{ ...styles.td, textAlign: "center" }}>
                          No matching records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  appLayout: {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: "#080504",
    color: "#eadcc5",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  sidebar: {
    width: "260px",
    backgroundColor: "#150a07",
    borderRight: "1px solid #3b2412",
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
  },
  brand: {
    height: "70px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "0 20px",
    borderBottom: "1px solid #332012",
  },
  brandMark: {
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    background: "#2b170e",
    border: "1px solid #9b6c2e",
    color: "#e7c477",
    display: "grid",
    placeItems: "center",
    fontWeight: 800,
    fontSize: "13px",
  },
  brandTitle: {
    fontWeight: 800,
    fontSize: "14px",
    letterSpacing: "1px",
    color: "#f3e8d2",
  },
  brandSub: {
    fontSize: "10px",
    color: "#dcae55",
    fontWeight: 700,
    letterSpacing: "0.5px",
  },
  roleHeader: {
    padding: "14px 20px 8px 20px",
  },
  roleTag: {
    fontSize: "10px",
    fontWeight: 700,
    letterSpacing: "1px",
    color: "#9b6c2e",
  },
  navMenu: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    padding: "6px 12px",
    flex: 1,
    overflowY: "auto",
  },
  navButton: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "9px 12px",
    backgroundColor: "transparent",
    border: "none",
    borderRadius: "6px",
    color: "#cbb39c",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
    textAlign: "left",
    transition: "all 0.15s ease",
  },
  navButtonActive: {
    backgroundColor: "#2b170e",
    color: "#f3e8d2",
    fontWeight: 700,
    borderLeft: "3px solid #dcae55",
  },
  navIcon: {
    fontSize: "14px",
    color: "#dcae55",
  },
  sidebarFooter: {
    padding: "16px",
    borderTop: "1px solid #332012",
    backgroundColor: "rgba(10, 5, 3, 0.5)",
  },
  testLabel: {
    fontSize: "10px",
    color: "#856e58",
    fontWeight: 700,
    marginBottom: "8px",
    letterSpacing: "0.5px",
  },
  testBtnGroup: {
    display: "flex",
    gap: "6px",
  },
  testBtn: {
    flex: 1,
    padding: "6px",
    fontSize: "10px",
    backgroundColor: "#1f110b",
    border: "1px solid #3b2412",
    color: "#e7c477",
    borderRadius: "4px",
    cursor: "pointer",
  },
  mainWrapper: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  topbar: {
    height: "70px",
    backgroundColor: "#150a07",
    borderBottom: "1px solid #332012",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 28px",
  },
  crumb: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
  },
  crumbDept: {
    color: "#a48e78",
    fontWeight: 700,
    letterSpacing: "0.5px",
  },
  crumbDivider: {
    color: "#543d2b",
  },
  crumbCurrent: {
    color: "#f3e8d2",
    fontWeight: 600,
  },
  userSection: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  userInfo: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
  },
  userName: {
    fontSize: "13px",
    fontWeight: 700,
    color: "#f3e8d2",
  },
  userRole: {
    fontSize: "11px",
    color: "#a48e78",
  },
  avatar: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: "#2b170e",
    border: "1px solid #9b6c2e",
    color: "#e7c477",
    display: "grid",
    placeItems: "center",
    fontWeight: 700,
    fontSize: "12px",
  },
  logoutButton: {
    padding: "7px 14px",
    backgroundColor: "#2b170e",
    border: "1px solid #3b2412",
    color: "#eadcc5",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: 600,
    cursor: "pointer",
  },
  content: {
    flex: 1,
    padding: "28px",
    overflowY: "auto",
  },
  pageHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "24px",
  },
  heading: {
    fontSize: "24px",
    fontWeight: 800,
    color: "#f3e8d2",
    margin: "0 0 6px 0",
  },
  subheading: {
    fontSize: "13px",
    color: "#a48e78",
    margin: 0,
  },
  primaryBtn: {
    padding: "10px 18px",
    borderRadius: "8px",
    border: "1px solid #dcae55",
    background: "linear-gradient(180deg, #b88628 0%, #875c13 100%)",
    color: "#fff",
    fontWeight: 700,
    fontSize: "13px",
    cursor: "pointer",
  },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "18px",
    marginBottom: "24px",
  },
  card: {
    backgroundColor: "#150a07",
    border: "1px solid #3b2412",
    borderRadius: "12px",
    padding: "18px",
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  cardIcon: {
    fontSize: "24px",
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    backgroundColor: "#2b170e",
    display: "grid",
    placeItems: "center",
  },
  cardLabel: {
    fontSize: "11px",
    color: "#a48e78",
    textTransform: "uppercase",
    fontWeight: 600,
  },
  cardValue: {
    fontSize: "22px",
    fontWeight: 800,
    color: "#f3e8d2",
    margin: "2px 0",
  },
  cardSub: {
    fontSize: "11px",
    color: "#dcae55",
  },
  panelsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "18px",
  },
  panel: {
    backgroundColor: "#150a07",
    border: "1px solid #3b2412",
    borderRadius: "12px",
    padding: "20px",
  },
  panelTitle: {
    margin: "0 0 6px 0",
    fontSize: "16px",
    fontWeight: 700,
    color: "#f3e8d2",
  },
  panelDesc: {
    fontSize: "12px",
    color: "#a48e78",
    margin: "0 0 16px 0",
  },
  statusRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 0",
    borderBottom: "1px solid #2b170e",
    fontSize: "13px",
  },
  statusDotGreen: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#10b981",
    display: "inline-block",
  },
  badgeSuccess: {
    backgroundColor: "rgba(16, 185, 129, 0.15)",
    color: "#6ee7b7",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    padding: "2px 8px",
    borderRadius: "4px",
    fontSize: "11px",
    fontWeight: 600,
  },
  badgePending: {
    backgroundColor: "rgba(245, 158, 11, 0.15)",
    color: "#fcd34d",
    border: "1px solid rgba(245, 158, 11, 0.3)",
    padding: "2px 8px",
    borderRadius: "4px",
    fontSize: "11px",
    fontWeight: 600,
  },
  badgeDept: {
    backgroundColor: "rgba(220, 174, 85, 0.15)",
    color: "#e7c477",
    border: "1px solid #9b6c2e",
    padding: "2px 8px",
    borderRadius: "4px",
    fontSize: "11px",
    fontWeight: 700,
  },
  infoRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 0",
    borderBottom: "1px solid #2b170e",
    fontSize: "13px",
  },
  infoKey: {
    color: "#a48e78",
  },
  infoVal: {
    color: "#eadcc5",
    fontWeight: 600,
  },
  toolbar: {
    display: "flex",
    gap: "10px",
    marginBottom: "16px",
  },
  searchInput: {
    flex: 1,
    padding: "10px 14px",
    backgroundColor: "#150a07",
    border: "1px solid #3b2412",
    borderRadius: "8px",
    color: "#f3e8d2",
    fontSize: "13px",
    outline: "none",
  },
  secondaryBtn: {
    padding: "10px 16px",
    backgroundColor: "#2b170e",
    border: "1px solid #3b2412",
    color: "#eadcc5",
    borderRadius: "8px",
    fontSize: "13px",
    cursor: "pointer",
  },
  tablePanel: {
    backgroundColor: "#150a07",
    border: "1px solid #3b2412",
    borderRadius: "12px",
    overflow: "hidden",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    fontSize: "13px",
  },
  th: {
    padding: "12px 16px",
    backgroundColor: "#1f110b",
    color: "#a48e78",
    fontSize: "11px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    borderBottom: "1px solid #3b2412",
  },
  tr: {
    borderBottom: "1px solid #2b170e",
  },
  td: {
    padding: "12px 16px",
    color: "#eadcc5",
  },
};
