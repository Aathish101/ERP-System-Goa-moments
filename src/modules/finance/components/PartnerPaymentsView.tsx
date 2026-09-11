"use client";

import { useState } from "react";
import { formatINR } from "../finance-data";
import type { PartnerPayout } from "../types";
import { downloadCsv } from "../../../erp-app";

export interface PartnerPaymentsViewProps {
  partnerPayouts: PartnerPayout[];
  onReleasePayout: (id: string) => void;
  onBatchReleaseDue: () => void;
  notify: (msg: string) => void;
}

export default function PartnerPaymentsView({
  partnerPayouts,
  onReleasePayout,
  onBatchReleaseDue,
  notify,
}: PartnerPaymentsViewProps) {
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const filtered = partnerPayouts.filter(
    (p) => statusFilter === "All" || p.payoutStatus === statusFilter
  );

  const totalGrossBookings = partnerPayouts.reduce((sum, p) => sum + p.grossBookings, 0);
  const totalCommissionEarned = partnerPayouts.reduce((sum, p) => sum + p.commissionEarned, 0);
  const totalTdsDeducted = partnerPayouts.reduce((sum, p) => sum + p.tdsDeducted, 0);
  const totalDueNow = partnerPayouts
    .filter((p) => p.payoutStatus === "Due for Release")
    .reduce((sum, p) => sum + p.netPayable, 0);
  const totalReleased = partnerPayouts
    .filter((p) => p.payoutStatus === "Released")
    .reduce((sum, p) => sum + p.netPayable, 0);

  const dueCount = partnerPayouts.filter((p) => p.payoutStatus === "Due for Release").length;

  const exportCsv = () => {
    downloadCsv(
      "goa-moments-partner-payouts.csv",
      ["Partner ID", "Partner Name", "Category", "Gross Bookings (INR)", "Commission Rate %", "Commission Retained (INR)", "TDS Rate %", "TDS Deducted (INR)", "Net Payable (INR)", "Bank Account", "Payout Status", "Scheduled Date", "Released Date", "UTR Reference"],
      filtered.map((p) => [
        p.partnerId,
        p.partnerName,
        p.category,
        p.grossBookings,
        `${p.commissionRate}%`,
        p.commissionEarned,
        `${p.tdsRate}%`,
        p.tdsDeducted,
        p.netPayable,
        p.bankAccount,
        p.payoutStatus,
        p.scheduledDate,
        p.releasedAt || "Pending",
        p.utrRef || "Pending",
      ])
    );
    notify("Partner payouts exported to CSV");
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">HOSPITALITY & MARINE PARTNER SETTLEMENTS</span>
          <h1>Partner Payments & Commissions</h1>
          <p>
            Transparent settlement clearing for 5-star hotel partners (Taj, W Goa), private yacht owners, and excursion providers with statutory TDS deductions.
          </p>
        </div>
        <div className="page-actions">
          <button className="secondary-btn" onClick={exportCsv}>
            ↓ Export Payout Schedule (CSV)
          </button>
          {dueCount > 0 && (
            <button
              className="primary-btn gold-btn"
              onClick={() => {
                onBatchReleaseDue();
                notify(`Batch release executed for ${dueCount} due partner payouts (${formatINR(totalDueNow)})`);
              }}
            >
              ✓ Authorize & Release All Due Payouts ({formatINR(totalDueNow, true)})
            </button>
          )}
        </div>
      </div>

      {/* Partner Clearing KPIs */}
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon finance-icon-gold">
            <svg viewBox="0 0 24 24">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87" />
              <path d="M16 3.13a4 4 0 010 7.75" />
            </svg>
          </div>
          <div>
            <span>TOTAL PARTNER BOOKINGS</span>
            <strong>{formatINR(totalGrossBookings, true)}</strong>
            <small>Across {partnerPayouts.length} luxury partner estates</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-green">
            <svg viewBox="0 0 24 24">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
          </div>
          <div>
            <span>GOA MOMENTS COMMISSION</span>
            <strong>{formatINR(totalCommissionEarned, true)}</strong>
            <small>Retained platform profit share (15-22%)</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-rose">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div>
            <span>NET DUE FOR IMMEDIATE DISPENSE</span>
            <strong className={dueCount ? "danger-text" : ""}>
              {formatINR(totalDueNow, true)}
            </strong>
            <small>{dueCount} partner remittances queued</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-cyan">
            <svg viewBox="0 0 24 24">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div>
            <span>TOTAL SETTLED & RELEASED</span>
            <strong>{formatINR(totalReleased, true)}</strong>
            <small>TDS Deducted (Sec 194H/C): {formatINR(totalTdsDeducted, true)}</small>
          </div>
        </article>
      </div>

      {/* Partner Remittance Table */}
      <section className="panel">
        <div className="filters">
          <div className="filter-tabs">
            {["All", "Due for Release", "Scheduled", "Released", "On Hold"].map((status) => (
              <button
                key={status}
                className={statusFilter === status ? "active" : ""}
                onClick={() => setStatusFilter(status)}
              >
                {status}
                <span>
                  {status === "All"
                    ? partnerPayouts.length
                    : partnerPayouts.filter((p) => p.payoutStatus === status).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Partner Entity</th>
                <th>Category</th>
                <th>Gross Bookings (₹)</th>
                <th>Platform Split</th>
                <th>TDS Deducted</th>
                <th>Net Payable (₹)</th>
                <th>Bank Account</th>
                <th>Payout Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.partnerName}</strong>
                    <span className="task-meta">{item.partnerId} · Sched: {item.scheduledDate}</span>
                  </td>
                  <td>
                    <span className="finance-category-pill">{item.category}</span>
                  </td>
                  <td>
                    <strong>{formatINR(item.grossBookings)}</strong>
                  </td>
                  <td>
                    <span>
                      {item.commissionRate}% (<b>{formatINR(item.commissionEarned)}</b>)
                    </span>
                  </td>
                  <td>
                    <span className="muted">
                      {item.tdsRate}% (<b>{formatINR(item.tdsDeducted)}</b>)
                    </span>
                  </td>
                  <td>
                    <strong className="amount-outflow">{formatINR(item.netPayable)}</strong>
                  </td>
                  <td>
                    <code>{item.bankAccount}</code>
                    {item.utrRef && <span className="task-meta">UTR: {item.utrRef}</span>}
                  </td>
                  <td>
                    <span
                      className={`status-chip ${
                        item.payoutStatus === "Released"
                          ? "completed"
                          : item.payoutStatus === "Due for Release"
                          ? "review"
                          : item.payoutStatus === "Scheduled"
                          ? "working"
                          : "blocked"
                      }`}
                    >
                      <i /> {item.payoutStatus}
                    </span>
                  </td>
                  <td>
                    {item.payoutStatus === "Due for Release" ? (
                      <button
                        className="primary-btn mini-btn"
                        onClick={() => {
                          onReleasePayout(item.id);
                          notify(`Payout of ${formatINR(item.netPayable)} released to ${item.partnerName}`);
                        }}
                      >
                        Release Wire
                      </button>
                    ) : item.payoutStatus === "Released" ? (
                      <span className="live-status-dot">
                        <i /> Dispatched
                      </span>
                    ) : (
                      <span className="muted">Scheduled</span>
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
