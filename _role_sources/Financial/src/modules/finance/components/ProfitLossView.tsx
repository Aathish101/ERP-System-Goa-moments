"use client";

import { useState } from "react";
import { formatINR } from "../finance-data";
import type { ProfitLossStatement } from "../types";
import { downloadCsv } from "../../../erp-app";

export interface ProfitLossViewProps {
  profitLoss: ProfitLossStatement;
  notify: (msg: string) => void;
}

export default function ProfitLossView({ profitLoss, notify }: ProfitLossViewProps) {
  const [selectedView, setSelectedView] = useState<"Statement" | "Monthly Comparative">("Statement");

  const exportCsv = () => {
    downloadCsv(
      "goa-moments-profit-and-loss-statement.csv",
      ["Period / Line Item", "Gross Revenue (INR)", "COGS (INR)", "Gross Profit (INR)", "Gross Margin %", "OPEX (INR)", "EBITDA (INR)", "EBITDA Margin %", "Net Profit (INR)", "Net Margin %"],
      profitLoss.monthlyTrends.map((m) => [
        m.month,
        m.revenue,
        m.cogs,
        m.grossProfit,
        `${m.grossMargin}%`,
        m.opex,
        m.ebitda,
        `${m.ebitdaMargin}%`,
        m.netProfit,
        `${m.netMargin}%`,
      ])
    );
    notify("P&L Statement exported to CSV");
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">INCOME STATEMENT & PROFITABILITY</span>
          <h1>Profit & Loss (P&L) Statement</h1>
          <p>
            Comprehensive corporate income statement: Operating revenue, cost of service goods (COGS), EBITDA margins, and net retained earnings.
          </p>
        </div>
        <div className="page-actions">
          <button className="secondary-btn" onClick={exportCsv}>
            ↓ Export P&L (CSV)
          </button>
        </div>
      </div>

      {/* P&L Executive Summary Metrics */}
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon finance-icon-gold">
            <svg viewBox="0 0 24 24">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
            </svg>
          </div>
          <div>
            <span>GROSS OPERATING REVENUE</span>
            <strong>{formatINR(profitLoss.grossRevenue, true)}</strong>
            <small>Gross Margin: {profitLoss.grossMarginPct}%</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-cyan">
            <svg viewBox="0 0 24 24">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
          </div>
          <div>
            <span>EBITDA OPERATING PROFIT</span>
            <strong>{formatINR(profitLoss.ebitda, true)}</strong>
            <small className="trend-up">{profitLoss.ebitdaMarginPct}% EBITDA Margin</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-green">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div>
            <span>NET RETAINED PROFIT</span>
            <strong className="amount-inflow">{formatINR(profitLoss.netProfit, true)}</strong>
            <small className="trend-up">{profitLoss.netMarginPct}% Net Margin (Post Tax)</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-rose">
            <svg viewBox="0 0 24 24">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            </svg>
          </div>
          <div>
            <span>CORPORATE TAX & STATUTORY</span>
            <strong>{formatINR(profitLoss.corporateTax, true)}</strong>
            <small>Advance Tax & GST Output cleared</small>
          </div>
        </article>
      </div>

      {/* Switcher Tabs */}
      <div className="filters" style={{ marginBottom: "16px" }}>
        <div className="filter-tabs">
          <button
            className={selectedView === "Statement" ? "active" : ""}
            onClick={() => setSelectedView("Statement")}
          >
            Formal Income Statement ({profitLoss.fiscalYear})
          </button>
          <button
            className={selectedView === "Monthly Comparative" ? "active" : ""}
            onClick={() => setSelectedView("Monthly Comparative")}
          >
            6-Month Comparative Variance
          </button>
        </div>
      </div>

      {selectedView === "Statement" ? (
        <section className="panel pl-statement-panel">
          <div className="statement-header">
            <h3>GOA MOMENTS HOSPITALITY & LUXURY TRAVEL PVT LTD</h3>
            <h4>STATEMENT OF PROFIT AND LOSS (UNAUDITED MANAGEMENT ACCOUNTS)</h4>
            <p>For the Period Ended September 2026 · Currency: Indian Rupee (INR ₹)</p>
          </div>

          <table className="pl-table">
            <tbody>
              {/* REVENUE SECTION */}
              <tr className="pl-section-head">
                <td colSpan={2}>I. REVENUE FROM OPERATIONS</td>
                <td className="text-right"><strong>Amount (₹)</strong></td>
              </tr>
              <tr>
                <td className="pl-indent">Luxury Villa Buyouts & Heritage Estate Bookings</td>
                <td className="muted">SAC 996311</td>
                <td className="text-right">{formatINR(3240000)}</td>
              </tr>
              <tr>
                <td className="pl-indent">Yacht, Catamaran & Marine Sunset Charters</td>
                <td className="muted">SAC 996411</td>
                <td className="text-right">{formatINR(1850000)}</td>
              </tr>
              <tr>
                <td className="pl-indent">Corporate Leadership & MICE Retreat Packages</td>
                <td className="muted">SAC 998555</td>
                <td className="text-right">{formatINR(1280000)}</td>
              </tr>
              <tr>
                <td className="pl-indent">Bespoke Beach & Gourmet Dining Experiences</td>
                <td className="muted">SAC 996331</td>
                <td className="text-right">{formatINR(475000)}</td>
              </tr>
              <tr className="pl-subtotal-row">
                <td colSpan={2}><strong>TOTAL REVENUE FROM OPERATIONS (A)</strong></td>
                <td className="text-right"><strong>{formatINR(profitLoss.grossRevenue)}</strong></td>
              </tr>

              {/* COGS SECTION */}
              <tr className="pl-section-head">
                <td colSpan={2}>II. COST OF SERVICES & DIRECT GOODS (COGS)</td>
                <td className="text-right" />
              </tr>
              <tr>
                <td className="pl-indent">Resort Partner Booking Shares (Taj, W Goa, Alila)</td>
                <td className="muted">Direct Cost</td>
                <td className="text-right">{formatINR(profitLoss.cogs.partnerResortCosts)}</td>
              </tr>
              <tr>
                <td className="pl-indent">Marine Catamaran Fuel, Docking & Skipper Charges</td>
                <td className="muted">Vessel Cost</td>
                <td className="text-right">{formatINR(profitLoss.cogs.charterYachtFuelCharter)}</td>
              </tr>
              <tr>
                <td className="pl-indent">VIP Guest Hospitality, Artisan Food & Bar Supplies</td>
                <td className="muted">Catering</td>
                <td className="text-right">{formatINR(profitLoss.cogs.guestHospitalityCatering)}</td>
              </tr>
              <tr>
                <td className="pl-indent">Chauffeur Prado/Mercedes Transportation & Logistics</td>
                <td className="muted">Ground Fleet</td>
                <td className="text-right">{formatINR(profitLoss.cogs.transportationLogistics)}</td>
              </tr>
              <tr className="pl-subtotal-row">
                <td colSpan={2}><strong>TOTAL COST OF SERVICES (B)</strong></td>
                <td className="text-right"><strong>{formatINR(profitLoss.cogs.total)}</strong></td>
              </tr>

              {/* GROSS PROFIT */}
              <tr className="pl-highlight-row">
                <td colSpan={2}><strong>III. GROSS PROFIT (A - B)</strong></td>
                <td className="text-right"><strong className="amount-inflow">{formatINR(profitLoss.grossProfit)} ({profitLoss.grossMarginPct}%)</strong></td>
              </tr>

              {/* OPEX SECTION */}
              <tr className="pl-section-head">
                <td colSpan={2}>IV. OPERATING EXPENSES (OPEX)</td>
                <td className="text-right" />
              </tr>
              <tr>
                <td className="pl-indent">Employee Salaries, Leadership Retainers & Staff Costs</td>
                <td className="muted">Payroll</td>
                <td className="text-right">{formatINR(profitLoss.opex.salariesAndWages)}</td>
              </tr>
              <tr>
                <td className="pl-indent">Luxury Brand Marketing & Targeted Digital Ads</td>
                <td className="muted">Acquisition</td>
                <td className="text-right">{formatINR(profitLoss.opex.marketingAndAdvertising)}</td>
              </tr>
              <tr>
                <td className="pl-indent">Estate Office Leases, Villa Utilities & Telecom</td>
                <td className="muted">Rent & Utility</td>
                <td className="text-right">{formatINR(profitLoss.opex.officeRentAndUtilities)}</td>
              </tr>
              <tr>
                <td className="pl-indent">Statutory Legal, KPMG Tax Audit & Compliance Retainer</td>
                <td className="muted">Professional</td>
                <td className="text-right">{formatINR(profitLoss.opex.legalAndAccountingFees)}</td>
              </tr>
              <tr>
                <td className="pl-indent">ERP Cloud Hosting, Cyber Security & SaaS Subscriptions</td>
                <td className="muted">Technology</td>
                <td className="text-right">{formatINR(profitLoss.opex.technologyAndCloud)}</td>
              </tr>
              <tr className="pl-subtotal-row">
                <td colSpan={2}><strong>TOTAL OPERATING EXPENSES (C)</strong></td>
                <td className="text-right"><strong>{formatINR(profitLoss.opex.total - profitLoss.opex.depreciation)}</strong></td>
              </tr>

              {/* EBITDA */}
              <tr className="pl-highlight-row">
                <td colSpan={2}><strong>V. OPERATING EBITDA (Gross Profit - Cash OPEX)</strong></td>
                <td className="text-right"><strong>{formatINR(profitLoss.ebitda)} ({profitLoss.ebitdaMarginPct}%)</strong></td>
              </tr>

              {/* DEPRECIATION & TAX */}
              <tr>
                <td className="pl-indent">Depreciation & Amortization on Marine & Fleet Assets</td>
                <td className="muted">Non-cash</td>
                <td className="text-right">{formatINR(profitLoss.opex.depreciation)}</td>
              </tr>
              <tr>
                <td className="pl-indent">Finance Charges & Bank Transfer Gateway Fees</td>
                <td className="muted">Interest</td>
                <td className="text-right">{formatINR(profitLoss.interestExpense)}</td>
              </tr>
              <tr>
                <td className="pl-indent">Provision for Corporate Income Tax (25%)</td>
                <td className="muted">Statutory Tax</td>
                <td className="text-right">{formatINR(profitLoss.corporateTax)}</td>
              </tr>

              {/* NET PROFIT */}
              <tr className="pl-grand-profit-row">
                <td colSpan={2}>
                  <strong>VI. NET PROFIT AFTER TAX (PAT) · REVENUE SURPLUS</strong>
                  <span className="task-meta">Transferred to Retained Earnings Reserves</span>
                </td>
                <td className="text-right">
                  <strong className="amount-inflow" style={{ fontSize: "16px" }}>
                    {formatINR(profitLoss.netProfit)} ({profitLoss.netMarginPct}%)
                  </strong>
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      ) : (
        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">MONTH-OVER-MONTH VARIANCE</span>
              <h3>6-Month Comparative P&L Track</h3>
              <p>Performance trajectory across Q1 and Q2/Q3 FY 2025-26.</p>
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Gross Revenue (₹)</th>
                  <th>COGS (₹)</th>
                  <th>Gross Profit (₹)</th>
                  <th>Gross Margin</th>
                  <th>OPEX (₹)</th>
                  <th>EBITDA (₹)</th>
                  <th>Net Profit (₹)</th>
                  <th>Net Margin</th>
                </tr>
              </thead>
              <tbody>
                {profitLoss.monthlyTrends.map((m) => (
                  <tr key={m.month}>
                    <td><strong>{m.month}</strong></td>
                    <td><strong>{formatINR(m.revenue)}</strong></td>
                    <td><span className="muted">{formatINR(m.cogs)}</span></td>
                    <td><span>{formatINR(m.grossProfit)}</span></td>
                    <td><span className="period-pill">{m.grossMargin}%</span></td>
                    <td><span className="muted">{formatINR(m.opex)}</span></td>
                    <td><strong>{formatINR(m.ebitda)}</strong></td>
                    <td><strong className="amount-inflow">{formatINR(m.netProfit)}</strong></td>
                    <td><span className="status-chip completed"><i /> {m.netMargin}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
