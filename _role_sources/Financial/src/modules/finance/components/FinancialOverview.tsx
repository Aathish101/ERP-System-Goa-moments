"use client";

import { useState } from "react";
import { formatINR, type BankAccountSnapshot } from "../finance-data";
import type {
  RevenueItem,
  PaymentItem,
  InvoiceItem,
  PartnerPayout,
  ReceivableItem,
  PayableItem,
  ProfitLossStatement,
  TransactionItem,
} from "../types";

export interface FinancialOverviewProps {
  bankAccounts: BankAccountSnapshot[];
  revenueItems: RevenueItem[];
  paymentItems: PaymentItem[];
  invoices: InvoiceItem[];
  partnerPayouts: PartnerPayout[];
  receivables: ReceivableItem[];
  payables: PayableItem[];
  profitLoss: ProfitLossStatement;
  transactions: TransactionItem[];
  goTo: (page: string) => void;
  openCreateInvoice: () => void;
  openLogExpense: () => void;
  openInitiatePayment: () => void;
  openReleasePayouts: () => void;
}

export default function FinancialOverview({
  bankAccounts,
  revenueItems,
  paymentItems,
  invoices,
  partnerPayouts,
  receivables,
  payables,
  profitLoss,
  transactions,
  goTo,
  openCreateInvoice,
  openLogExpense,
  openInitiatePayment,
  openReleasePayouts,
}: FinancialOverviewProps) {
  const [activeTrendTab, setActiveTrendTab] = useState<"Revenue" | "Net Profit" | "EBITDA">("Revenue");

  const totalBankBalance = bankAccounts.reduce((sum, acc) => sum + acc.balance, 0);
  const totalReceivables = receivables.reduce((sum, r) => sum + r.amountDue, 0);
  const totalPayables = payables.reduce((sum, p) => sum + p.amountDue, 0);
  const duePartnerPayouts = partnerPayouts
    .filter((p) => p.payoutStatus === "Due for Release")
    .reduce((sum, p) => sum + p.netPayable, 0);

  const pendingInvoicesCount = invoices.filter((inv) => inv.status !== "Paid").length;
  const overdueReceivablesCount = receivables.filter((r) => r.daysOverdue > 0).length;

  return (
    <div className="finance-overview-root">
      {/* Executive Command Signal Banner */}
      <div className="command-signal">
        <div className="command-signal-copy">
          <span>
            <i /> TREASURY & LIQUIDITY COMMAND · LIVE ERP
          </span>
          <strong>Total Liquid Capital: {formatINR(totalBankBalance)}</strong>
          <small>
            Consolidated balances across Panaji Corporate HDFC, ICICI Yield Reserve, and Real-time Payment Gateways.
          </small>
        </div>
        <div className="signal-route">
          <span title="Bank Wires">HDFC</span>
          <i />
          <span title="Gateway Escrow">RZP</span>
          <i />
          <span title="Treasury Reserve">ICICI</span>
          <i />
          <span title="Forex Global">STRP</span>
        </div>
        <div className="signal-score">
          <span>RUNWAY / SOLVENCY</span>
          <strong>18.4 MONTHS</strong>
          <small style={{ color: "#a5b4c4", fontSize: "7px" }}>Zero External Debt</small>
        </div>
      </div>

      {/* Quick Action Operations Bar */}
      <div className="finance-actions-bar">
        <div className="actions-left">
          <button className="primary-btn" onClick={openInitiatePayment}>
            <span>↗</span> Initiate Wire / Payment
          </button>
          <button className="secondary-btn" onClick={openCreateInvoice}>
            <span>+</span> Generate GST Invoice
          </button>
          <button className="secondary-btn" onClick={openLogExpense}>
            <span>✎</span> Log Expense Receipt
          </button>
          <button className="secondary-btn gold-highlight" onClick={openReleasePayouts}>
            <span>✓</span> Release Partner Payouts ({partnerPayouts.filter((p) => p.payoutStatus === "Due for Release").length})
          </button>
        </div>
        <div className="actions-right">
          <div className="fiscal-period-tag">
            <span>FISCAL PERIOD</span>
            <strong>{profitLoss.fiscalYear} · Q3</strong>
          </div>
        </div>
      </div>

      {/* Primary 4-Stat High-Impact KPI Grid */}
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon finance-icon-gold">
            <svg viewBox="0 0 24 24">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
            </svg>
          </div>
          <div>
            <span>MONTHLY GROSS REVENUE</span>
            <strong>{formatINR(profitLoss.grossRevenue, true)}</strong>
            <small className="trend-up">↑ +14.2% vs last month · 61.5% Gross Margin</small>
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
            <span>NET PROFIT (SEPT MTD)</span>
            <strong>{formatINR(profitLoss.netProfit, true)}</strong>
            <small className="trend-up">EBITDA: {formatINR(profitLoss.ebitda, true)} ({profitLoss.ebitdaMarginPct}%)</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-blue">
            <svg viewBox="0 0 24 24">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
          </div>
          <div>
            <span>ACCOUNTS RECEIVABLE</span>
            <strong>{formatINR(totalReceivables, true)}</strong>
            <small className={overdueReceivablesCount ? "trend-alert" : ""}>
              {overdueReceivablesCount ? `⚠ ${overdueReceivablesCount} Overdue Follow-ups` : "All current"}
            </small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-rose">
            <svg viewBox="0 0 24 24">
              <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          </div>
          <div>
            <span>ACCOUNTS PAYABLE & DUE</span>
            <strong>{formatINR(totalPayables, true)}</strong>
            <small>Partner Payouts Due: {formatINR(duePartnerPayouts, true)}</small>
          </div>
        </article>
      </div>

      {/* Treasury & Bank Balances Section */}
      <section className="panel section-block">
        <div className="panel-head">
          <div>
            <span className="eyebrow">TREASURY & GATEWAY CLEARING</span>
            <h3>Active Bank Accounts & Settlement Portals</h3>
            <p>Direct live balances synced with pan-India banking APIs & escrow payment gateways.</p>
          </div>
          <button className="text-btn" onClick={() => goTo("Payments")}>
            View All Payments & Transfers →
          </button>
        </div>

        <div className="bank-accounts-grid">
          {bankAccounts.map((account) => (
            <div className="bank-account-card" key={account.id}>
              <div className="bank-card-header">
                <div className="bank-logo-badge">
                  {account.type === "Current Account" && "HDFC"}
                  {account.type === "Treasury Reserve" && "ICICI"}
                  {account.type === "Gateway Escrow" && "RZP"}
                  {account.type === "Forex International" && "STRP"}
                </div>
                <div>
                  <h4>{account.name}</h4>
                  <span>{account.accountNumberMasked} · {account.bank}</span>
                </div>
              </div>
              <div className="bank-card-balance">
                <strong>{formatINR(account.balance)}</strong>
                <span className="bank-type-pill">{account.type}</span>
              </div>
              <div className="bank-card-footer">
                <small>Synced: {account.lastUpdated}</small>
                <span className="live-status-dot">
                  <i /> Reconciled
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Financial Performance Trend & Revenue by Stream */}
      <div className="dashboard-grid">
        {/* Monthly Trend Visualizer */}
        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">FINANCIAL PERFORMANCE TRAJECTORY</span>
              <h3>6-Month Revenue & Net Margin Flow</h3>
              <p>Tracking Gross Bookings vs COGS and Net Retained Profit (Apr - Sep 2026).</p>
            </div>
            <div className="filter-tabs">
              {(["Revenue", "Net Profit", "EBITDA"] as const).map((tab) => (
                <button
                  key={tab}
                  className={activeTrendTab === tab ? "active" : ""}
                  onClick={() => setActiveTrendTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="pl-visual-chart">
            {profitLoss.monthlyTrends.map((trend) => {
              const maxVal = 7500000;
              const revHeight = Math.round((trend.revenue / maxVal) * 100);
              const profitHeight = Math.round((trend.netProfit / maxVal) * 100);
              const ebitdaHeight = Math.round((trend.ebitda / maxVal) * 100);
              const activeVal =
                activeTrendTab === "Revenue"
                  ? trend.revenue
                  : activeTrendTab === "Net Profit"
                  ? trend.netProfit
                  : trend.ebitda;
              const activeHeight =
                activeTrendTab === "Revenue"
                  ? revHeight
                  : activeTrendTab === "Net Profit"
                  ? profitHeight
                  : ebitdaHeight;

              return (
                <div className="chart-bar-group" key={trend.month}>
                  <div className="bar-column">
                    <div
                      className={`bar-fill ${
                        activeTrendTab === "Revenue"
                          ? "gold-bar"
                          : activeTrendTab === "Net Profit"
                          ? "green-bar"
                          : "blue-bar"
                      }`}
                      style={{ height: `${Math.max(activeHeight, 15)}%` }}
                    >
                      <span className="bar-tooltip">{formatINR(activeVal, true)}</span>
                    </div>
                  </div>
                  <strong className="bar-month">{trend.month.split(" ")[0]}</strong>
                  <small className="bar-sub">{formatINR(activeVal, true)}</small>
                </div>
              );
            })}
          </div>

          <div className="chart-legend-row">
            <span className="legend-item">
              <i className="legend-gold" /> Gross Bookings
            </span>
            <span className="legend-item">
              <i className="legend-blue" /> EBITDA Operating Margin (35.8%)
            </span>
            <span className="legend-item">
              <i className="legend-green" /> Net Retained Margin (22.1%)
            </span>
            <button className="text-btn" onClick={() => goTo("Profits & loss")}>
              Full P&L Breakdown →
            </button>
          </div>
        </section>

        {/* Revenue Stream Breakdown & Pending Actions */}
        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">REVENUE CHANNELS</span>
              <h3>Top Earning Streams (MTD)</h3>
              <p>Breakdown across luxury hospitality, yachting, and corporate events.</p>
            </div>
            <button className="text-btn" onClick={() => goTo("Revenue")}>
              View All Revenue →
            </button>
          </div>

          <div className="revenue-stream-list">
            {[
              { label: "Luxury Villa Buyouts & Private Estates", value: 3240000, pct: 47.3, color: "var(--gold)" },
              { label: "Catamaran & Yacht Private Charters", value: 1850000, pct: 27.0, color: "var(--blue)" },
              { label: "Corporate Leadership & MICE Retreats", value: 1280000, pct: 18.7, color: "var(--cyan)" },
              { label: "Bespoke Beach & Gourmet Dining Experiences", value: 475000, pct: 7.0, color: "var(--rose)" },
            ].map((stream) => (
              <div className="revenue-stream-row" key={stream.label}>
                <div className="stream-info">
                  <strong>{stream.label}</strong>
                  <span>{formatINR(stream.value)} · {stream.pct}% of total</span>
                </div>
                <div className="stream-bar-wrap">
                  <div className="stream-bar" style={{ width: `${stream.pct}%`, background: stream.color }} />
                </div>
              </div>
            ))}
          </div>

          <div className="finance-attention-card">
            <div className="attention-header">
              <svg viewBox="0 0 24 24" className="alert-icon">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <strong>Immediate Finance Action Items</strong>
            </div>
            <ul className="attention-list">
              <li>
                <span>Partner Payouts:</span>
                <strong>{formatINR(duePartnerPayouts)}</strong> due for release to W Goa & Mandovi Fleet.
              </li>
              <li>
                <span>Overdue Invoices:</span>
                <strong>{formatINR(1050200)}</strong> from Bain & Co (2 days overdue).
              </li>
              <li>
                <span>GST Compliance:</span> GSTR-3B monthly filing due in 10 days.
              </li>
            </ul>
          </div>
        </section>
      </div>

      {/* Recent High-Impact Financial Transactions Table */}
      <section className="panel section-block">
        <div className="panel-head">
          <div>
            <span className="eyebrow">REAL-TIME AUDIT TRAIL</span>
            <h3>Recent High-Value Financial Transactions</h3>
            <p>Live incoming client settlements, partner payouts, and treasury wires.</p>
          </div>
          <button className="text-btn" onClick={() => goTo("Transactions")}>
            Open Master Transaction Ledger ({transactions.length}) →
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Reference ID / UTR</th>
                <th>Counterparty</th>
                <th>Category</th>
                <th>Account</th>
                <th>Direction</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 6).map((txn) => (
                <tr key={txn.id}>
                  <td>
                    <strong>{txn.timestamp.split(" ")[0]}</strong>
                    <span className="task-meta">{txn.timestamp.split(" ")[1]}</span>
                  </td>
                  <td>
                    <code>{txn.refNumber}</code>
                  </td>
                  <td>
                    <strong>{txn.counterparty}</strong>
                  </td>
                  <td>
                    <span className="finance-category-pill">{txn.category}</span>
                  </td>
                  <td>
                    <span className="muted">{txn.account}</span>
                  </td>
                  <td>
                    <span className={`direction-pill ${txn.type === "Inflow" ? "inflow" : "outflow"}`}>
                      {txn.type === "Inflow" ? "+ INFLOW" : "- OUTFLOW"}
                    </span>
                  </td>
                  <td>
                    <strong className={txn.type === "Inflow" ? "amount-inflow" : "amount-outflow"}>
                      {txn.type === "Inflow" ? "+" : "-"} {formatINR(txn.amount)}
                    </strong>
                  </td>
                  <td>
                    <span className="status-chip completed">
                      <i /> {txn.status}
                    </span>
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
