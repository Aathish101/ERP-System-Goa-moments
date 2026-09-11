"use client";

import { useState, type FormEvent } from "react";
import type { FinanceUserProfile } from "../types";
import { formatINR } from "../finance-data";

export interface FinanceProfileViewProps {
  user: FinanceUserProfile;
  notify: (msg: string) => void;
}

export default function FinanceProfileView({ user, notify }: FinanceProfileViewProps) {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) {
      notify("New passwords do not match");
      return;
    }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
      notify("Security password updated successfully");
    }, 400);
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">FINANCIAL OFFICER CREDENTIALS</span>
          <h1>My Profile & Security Authority</h1>
          <p>
            Treasury sign-off authorization, banking signatory permissions, and cryptographic 2FA controls for Goa Moments ERP.
          </p>
        </div>
      </div>

      <div className="profile-grid">
        {/* Profile Card */}
        <section className="panel identity-card">
          <span className="avatar gold" style={{ width: "68px", height: "68px", fontSize: "18px" }}>
            {user.initials}
          </span>
          <h2>{user.name}</h2>
          <p>{user.title}</p>
          <div style={{ marginTop: "8px" }}>
            <span className="role-chip gm">{user.role}</span>
          </div>

          <div className="identity-details">
            <span>
              <b>Employee ID</b>
              {user.id}
            </span>
            <span>
              <b>Department</b>
              {user.department}
            </span>
            <span>
              <b>Fiscal Sign-off Limit</b>
              <strong className="amount-inflow" style={{ fontSize: "11px" }}>
                {formatINR(user.signOffLimit)}
              </strong>
            </span>
            <span>
              <b>Bank Signatory</b>
              <span className="check-dot" style={{ display: "inline-block", marginRight: "4px" }}>✓</span>
              Authorized Signatory
            </span>
            <span>
              <b>Corporate Email</b>
              {user.email}
            </span>
            <span>
              <b>Direct Hotline</b>
              {user.phone}
            </span>
          </div>

          <div className="truth-note" style={{ marginTop: "16px", textAlign: "left" }}>
            <svg viewBox="0 0 24 24">
              <path d="M12 3l8 4v5c0 5-3 8-8 10-5-2-8-5-8-10V7l8-4z" />
            </svg>
            <div>
              <strong>Multi-Sig Treasury Protocol</strong>
              <span>
                Disbursements above {formatINR(user.signOffLimit)} require dual sign-off with General Manager.
              </span>
            </div>
          </div>
        </section>

        {/* Security & Password Card */}
        <section className="panel password-card">
          <div className="panel-head">
            <div>
              <h3>Security & Password Management</h3>
              <p>Change your secure login credentials and update 2FA authorization keys.</p>
            </div>
          </div>

          <div className="security-badges-row">
            <div className="sec-badge">
              <span className="dot active" />
              <div>
                <strong>2-Factor Authentication</strong>
                <small>Hardware Token & Google Authenticator Active</small>
              </div>
            </div>
            <div className="sec-badge">
              <span className="dot active" />
              <div>
                <strong>IP Whitelist Enforcement</strong>
                <small>Miramar Headquarters & Encrypted VPN Only</small>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ marginTop: "20px" }}>
            <label>
              Current Password
              <input
                type="password"
                value={form.currentPassword}
                onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                required
              />
            </label>
            <label>
              New Treasury Password
              <input
                type="password"
                minLength={10}
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                required
              />
              <small>Minimum 10 characters with numbers and special symbols</small>
            </label>
            <label>
              Confirm New Password
              <input
                type="password"
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                required
              />
            </label>

            <button className="primary-btn" disabled={saving}>
              {saving ? "Updating..." : "Update Security Password"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
