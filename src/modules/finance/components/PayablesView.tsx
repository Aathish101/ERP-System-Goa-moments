"use client";

import { useState } from "react";
import { formatINR } from "../finance-data";
import type { PayableItem } from "../types";
import { downloadCsv } from "../../../erp-app";

export interface PayablesViewProps {
  payables: PayableItem[];
  onDisbursePayable: (id: string) => void;
  notify: (msg: string) => void;
}

export default function PayablesView({ payables, onDisbursePayable, notify }: PayablesViewProps) {
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const filtered = payables.filter(
    (p) => statusFilter === "All" || p.status === statusFilter
  );

  const totalPayables = payables.reduce((sum, p) => sum + p.amountDue, 0);
  const earlyDiscountSum = payables.reduce((sum, p) => sum + p.earlyDiscountAmount, 0);
  const readyCount = payables.filter((p) => p.status === "Ready to Disburse").length;
  const readyAmount = payables
    .filter((p) => p.status === "Ready to Disburse")
    .reduce((sum, p) => sum + p.amountDue, 0);

  const exportCsv = () => {
    downloadCsv(
      "goa-moments-accounts-payable-schedule.csv",
      ["Vendor Name", "Category", "Bill Number", "Amount Due (INR)", "Bill Date", "Due Date", "Aging Bracket", "Terms", "Early Discount (INR)", "Status", "Beneficiary Bank"],
      filtered.map((p) => [
        p.vendorName,
        p.vendorCategory,
        p.billNumber,
        p.amountDue,
        p.billDate,
        p.dueDate,
        p.agingBucket,
        p.terms,
        p.earlyDiscountAmount,
        p.status,
        p.beneficiaryBank,
      ])
    );
    notify("AP Liability Schedule exported to CSV");
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">VENDOR LIABILITIES & CASH OUTFLOW SCHEDULE</span>
          <h1>Accounts Payable (AP) & Liabilities</h1>
          <p>
            Manage vendor invoices, utility commitments, early payment discounts (2% 10 Net 30), and scheduled disbursements.
          </p>
        </div>
        <div className="page-actions">
          <button className="secondary-btn" onClick={exportCsv}>
            ↓ Export AP Schedule (CSV)
          </button>
        </div>
      </div>

      {/* AP Summary KPIs */}
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon finance-icon-rose">
            <svg viewBox="0 0 24 24">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
          </div>
          <div>
            <span>TOTAL VERIFIED LIABILITIES</span>
            <strong>{formatINR(totalPayables, true)}</strong>
            <small>Across {payables.length} verified trade vendors</small>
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
            <span>DAYS PAYABLE OUTSTANDING (DPO)</span>
            <strong style={{ fontSize: "22px", marginTop: "10px" }}>32.5 Days</strong>
            <small className="trend-up">Optimal treasury working capital cycle</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-gold">
            <svg viewBox="0 0 24 24">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
            </svg>
          </div>
          <div>
            <span>EARLY DISCOUNT POTENTIAL</span>
            <strong>{formatINR(earlyDiscountSum)}</strong>
            <small>Cash rebate via 2% Net 10 terms</small>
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
            <span>READY TO DISBURSE</span>
            <strong>{formatINR(readyAmount, true)}</strong>
            <small>{readyCount} approved vendor bills queued</small>
          </div>
        </article>
      </div>

      {/* Payables Table */}
      <section className="panel">
        <div className="filters">
          <div className="filter-tabs">
            {["All", "Ready to Disburse", "Scheduled", "Approval Required", "On Hold"].map(
              (status) => (
                <button
                  key={status}
                  className={statusFilter === status ? "active" : ""}
                  onClick={() => setStatusFilter(status)}
                >
                  {status}
                  <span>
                    {status === "All"
                      ? payables.length
                      : payables.filter((p) => p.status === status).length}
                  </span>
                </button>
              )
            )}
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Vendor Entity</th>
                <th>Category</th>
                <th>Bill Number</th>
                <th>Amount (₹)</th>
                <th>Due Date</th>
                <th>Aging Bracket</th>
                <th>Credit Terms</th>
                <th>Early Rebate</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.vendorName}</strong>
                    <span className="task-meta">{item.beneficiaryBank}</span>
                  </td>
                  <td>
                    <span className="finance-category-pill">{item.vendorCategory}</span>
                  </td>
                  <td>
                    <code className="account-code-badge">{item.billNumber}</code>
                  </td>
                  <td>
                    <strong className="amount-outflow">{formatINR(item.amountDue)}</strong>
                  </td>
                  <td>
                    <span>{item.dueDate}</span>
                  </td>
                  <td>
                    <span className="aging-pill current">{item.agingBucket}</span>
                  </td>
                  <td>
                    <span className="muted">{item.terms}</span>
                  </td>
                  <td>
                    {item.earlyDiscountAvailable ? (
                      <span className="discount-pill">
                        Save {formatINR(item.earlyDiscountAmount)}
                      </span>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`status-chip ${
                        item.status === "Ready to Disburse"
                          ? "review"
                          : item.status === "Scheduled"
                          ? "working"
                          : item.status === "Approval Required"
                          ? "blocked"
                          : "muted"
                      }`}
                    >
                      <i /> {item.status}
                    </span>
                  </td>
                  <td>
                    {item.status === "Ready to Disburse" ? (
                      <button
                        className="primary-btn mini-btn"
                        onClick={() => {
                          onDisbursePayable(item.id);
                          notify(`Disbursed ${formatINR(item.amountDue)} to ${item.vendorName}`);
                        }}
                      >
                        Disburse
                      </button>
                    ) : (
                      <span className="muted">Queued</span>
                    )}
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
