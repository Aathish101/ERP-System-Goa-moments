"use client";

import { useState } from "react";
import { formatINR } from "../finance-data";
import type { ReceivableItem } from "../types";
import { downloadCsv } from "../../../erp-app";

export interface ReceivablesViewProps {
  receivables: ReceivableItem[];
  onUpdateReminder: (id: string, newStatus: ReceivableItem["reminderStatus"]) => void;
  notify: (msg: string) => void;
}

export default function ReceivablesView({
  receivables,
  onUpdateReminder,
  notify,
}: ReceivablesViewProps) {
  const [agingFilter, setAgingFilter] = useState<string>("All");

  const filtered = receivables.filter(
    (r) => agingFilter === "All" || r.agingBucket.includes(agingFilter)
  );

  const totalDue = receivables.reduce((sum, r) => sum + r.amountDue, 0);
  const currentDue = receivables
    .filter((r) => r.agingBucket.includes("Current"))
    .reduce((sum, r) => sum + r.amountDue, 0);
  const overdue30 = receivables
    .filter((r) => r.agingBucket.includes("31-60"))
    .reduce((sum, r) => sum + r.amountDue, 0);
  const overdue90 = receivables
    .filter((r) => r.agingBucket.includes("90+"))
    .reduce((sum, r) => sum + r.amountDue, 0);

  const exportCsv = () => {
    downloadCsv(
      "goa-moments-accounts-receivable-aging.csv",
      ["Client Name", "Client Type", "Invoice Ref", "Amount Due (INR)", "Issue Date", "Due Date", "Aging Bracket", "Days Overdue", "Contact Person", "Phone", "Reminder Status"],
      filtered.map((r) => [
        r.clientName,
        r.clientType,
        r.invoiceRef,
        r.amountDue,
        r.issueDate,
        r.dueDate,
        r.agingBucket,
        r.daysOverdue,
        r.contactPerson,
        r.contactPhone,
        r.reminderStatus,
      ])
    );
    notify("AR Aging Report exported to CSV");
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">CREDIT CONTROL & CASH COLLECTION</span>
          <h1>Accounts Receivable (AR) & Aging</h1>
          <p>
            Monitor outstanding client receivables, corporate event balances, debtor aging buckets, and automated collection reminders.
          </p>
        </div>
        <div className="page-actions">
          <button className="secondary-btn" onClick={exportCsv}>
            ↓ Export AR Aging (CSV)
          </button>
        </div>
      </div>

      {/* AR Aging Metric Cards */}
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon finance-icon-gold">
            <svg viewBox="0 0 24 24">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
            </svg>
          </div>
          <div>
            <span>TOTAL RECEIVABLES OUTSTANDING</span>
            <strong>{formatINR(totalDue, true)}</strong>
            <small>Across {receivables.length} corporate & VIP clients</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-blue">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div>
            <span>DAYS SALES OUTSTANDING (DSO)</span>
            <strong style={{ fontSize: "22px", marginTop: "10px" }}>24.2 Days</strong>
            <small className="trend-up">Well below 35-day industry average</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-green">
            <svg viewBox="0 0 24 24">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div>
            <span>CURRENT BUCKET (0-30 DAYS)</span>
            <strong>{formatINR(currentDue, true)}</strong>
            <small>Normal credit terms (Healthy)</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-rose">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div>
            <span>HIGH RISK BUCKET (60+ DAYS)</span>
            <strong className="danger-text">{formatINR(overdue90, true)}</strong>
            <small>Requires legal & executive follow-up</small>
          </div>
        </article>
      </div>

      {/* Visual Aging Distribution Bar */}
      <section className="panel section-block">
        <div className="panel-head">
          <div>
            <span className="eyebrow">AGING SCHEDULE DISTRIBUTION</span>
            <h3>Debtor Aging Analysis</h3>
            <p>Visual breakdown of receivables across payment duration buckets.</p>
          </div>
        </div>

        <div className="aging-buckets-row">
          <div className="aging-bucket-item current">
            <span>0 - 30 Days (Current)</span>
            <strong>{formatINR(currentDue)}</strong>
            <small>{Math.round((currentDue / totalDue) * 100)}% of total</small>
            <div className="bucket-bar">
              <div style={{ width: `${Math.round((currentDue / totalDue) * 100)}%` }} />
            </div>
          </div>

          <div className="aging-bucket-item medium">
            <span>31 - 60 Days (Notice)</span>
            <strong>{formatINR(overdue30)}</strong>
            <small>{Math.round((overdue30 / totalDue) * 100)}% of total</small>
            <div className="bucket-bar">
              <div style={{ width: `${Math.round((overdue30 / totalDue) * 100)}%` }} />
            </div>
          </div>

          <div className="aging-bucket-item high-risk">
            <span>90+ Days (Escalated)</span>
            <strong>{formatINR(overdue90)}</strong>
            <small>{Math.round((overdue90 / totalDue) * 100)}% of total</small>
            <div className="bucket-bar">
              <div style={{ width: `${Math.round((overdue90 / totalDue) * 100)}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* Receivables Table */}
      <section className="panel">
        <div className="filters">
          <div className="filter-tabs">
            {["All", "Current", "31-60", "90+"].map((tab) => (
              <button
                key={tab}
                className={agingFilter === tab ? "active" : ""}
                onClick={() => setAgingFilter(tab)}
              >
                {tab === "All" ? "All Receivables" : `${tab} Days`}
                <span>
                  {tab === "All"
                    ? receivables.length
                    : receivables.filter((r) => r.agingBucket.includes(tab)).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Client / Debtor</th>
                <th>Client Type</th>
                <th>Invoice Ref</th>
                <th>Amount Due (₹)</th>
                <th>Due Date</th>
                <th>Aging Category</th>
                <th>Overdue Days</th>
                <th>Collection Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.clientName}</strong>
                    <span className="task-meta">{item.contactPerson} · {item.contactPhone}</span>
                  </td>
                  <td>
                    <span className="muted">{item.clientType}</span>
                  </td>
                  <td>
                    <code className="account-code-badge">{item.invoiceRef}</code>
                  </td>
                  <td>
                    <strong className="amount-outflow">{formatINR(item.amountDue)}</strong>
                  </td>
                  <td>
                    <span className={item.daysOverdue > 0 ? "danger-text" : ""}>
                      {item.dueDate}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`aging-pill ${
                        item.agingBucket.includes("Current")
                          ? "current"
                          : item.agingBucket.includes("31-60")
                          ? "warning"
                          : "critical"
                      }`}
                    >
                      {item.agingBucket}
                    </span>
                  </td>
                  <td>
                    <strong className={item.daysOverdue > 0 ? "danger-text" : "muted"}>
                      {item.daysOverdue > 0 ? `${item.daysOverdue}d overdue` : "On schedule"}
                    </strong>
                  </td>
                  <td>
                    <span
                      className={`status-chip ${
                        item.reminderStatus === "Initial Sent"
                          ? "working"
                          : item.reminderStatus === "Urgent Follow-up"
                          ? "review"
                          : "blocked"
                      }`}
                    >
                      <i /> {item.reminderStatus}
                    </span>
                  </td>
                  <td>
                    <button
                      className="primary-btn mini-btn"
                      onClick={() => {
                        onUpdateReminder(item.id, "Urgent Follow-up");
                        notify(`Payment reminder dispatched to ${item.contactPerson} (${item.clientName})`);
                      }}
                    >
                      ✉ Send Reminder
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
