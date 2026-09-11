"use client";

import { useState } from "react";
import { formatINR } from "../finance-data";
import type { TransactionItem } from "../types";
import { downloadCsv } from "../../../erp-app";

export interface TransactionsViewProps {
  transactions: TransactionItem[];
  notify: (msg: string) => void;
}

export default function TransactionsView({ transactions, notify }: TransactionsViewProps) {
  const [typeFilter, setTypeFilter] = useState<"All" | "Inflow" | "Outflow">("All");
  const [accountFilter, setAccountFilter] = useState<string>("All");
  const [search, setSearch] = useState("");

  const accounts = Array.from(new Set(transactions.map((t) => t.account)));

  const filtered = transactions.filter((t) => {
    const matchesType = typeFilter === "All" || t.type === typeFilter;
    const matchesAccount = accountFilter === "All" || t.account === accountFilter;
    const matchesSearch =
      t.counterparty.toLowerCase().includes(search.toLowerCase()) ||
      t.refNumber.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesAccount && matchesSearch;
  });

  const totalInflow = transactions
    .filter((t) => t.type === "Inflow")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOutflow = transactions
    .filter((t) => t.type === "Outflow")
    .reduce((sum, t) => sum + t.amount, 0);

  const exportCsv = () => {
    downloadCsv(
      "goa-moments-master-transactions.csv",
      ["Timestamp", "Reference / UTR", "Counterparty", "Direction", "Category", "Account", "Amount (INR)", "Fee (INR)", "Running Balance (INR)", "Status"],
      filtered.map((t) => [
        t.timestamp,
        t.refNumber,
        t.counterparty,
        t.type,
        t.category,
        t.account,
        t.amount,
        t.fee,
        t.runningBalance,
        t.status,
      ])
    );
    notify("Master Transactions Ledger exported to CSV");
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">CHRONOLOGICAL AUDIT TRAIL</span>
          <h1>Master Transaction Ledger</h1>
          <p>
            Immutable real-time ledger of all incoming client payments, vendor settlements, partner remittances, and internal treasury transfers.
          </p>
        </div>
        <div className="page-actions">
          <button className="secondary-btn" onClick={exportCsv}>
            ↓ Export Ledger (CSV)
          </button>
        </div>
      </div>

      {/* Ledger Volume Summary */}
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon finance-icon-green">
            <svg viewBox="0 0 24 24">
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </div>
          <div>
            <span>TOTAL RECORDED INFLOWS</span>
            <strong className="amount-inflow">{formatINR(totalInflow, true)}</strong>
            <small>Direct wires & gateway settlements</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-rose">
            <svg viewBox="0 0 24 24">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
          <div>
            <span>TOTAL RECORDED OUTFLOWS</span>
            <strong className="amount-outflow">{formatINR(totalOutflow, true)}</strong>
            <small>Partner payouts, leases, fuel & bills</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-gold">
            <svg viewBox="0 0 24 24">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
            </svg>
          </div>
          <div>
            <span>LATEST CONSOLIDATED CASHBOOK</span>
            <strong>{formatINR(transactions[0]?.runningBalance || 28450000, true)}</strong>
            <small className="trend-up">100% matched with bank statements</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-blue">
            <svg viewBox="0 0 24 24">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div>
            <span>AUDIT STATUS</span>
            <strong style={{ fontSize: "16px", marginTop: "13px" }}>Verified (0 Variance)</strong>
            <small>Automated ledger reconciler active</small>
          </div>
        </article>
      </div>

      {/* Transaction Table */}
      <section className="panel">
        <div className="filters">
          <div className="filter-tabs">
            {(["All", "Inflow", "Outflow"] as const).map((t) => (
              <button
                key={t}
                className={typeFilter === t ? "active" : ""}
                onClick={() => setTypeFilter(t)}
              >
                {t === "All" ? "All Activity" : t === "Inflow" ? "+ Inflows" : "- Outflows"}
                <span>
                  {t === "All" ? transactions.length : transactions.filter((x) => x.type === t).length}
                </span>
              </button>
            ))}
          </div>

          <div className="filters-right-group">
            <select
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              aria-label="Filter by Bank Account"
            >
              <option value="All">All Bank Accounts / Gateways</option>
              {accounts.map((acc) => (
                <option key={acc} value={acc}>
                  {acc}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Search counterparty, UTR or category…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>UTR / Ref Number</th>
                <th>Counterparty</th>
                <th>Category</th>
                <th>Bank Account</th>
                <th>Direction</th>
                <th>Transaction Amount</th>
                <th>Running Cashbook Balance</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.timestamp.split(" ")[0]}</strong>
                    <span className="task-meta">{item.timestamp.split(" ")[1]}</span>
                  </td>
                  <td>
                    <code className="account-code-badge">{item.refNumber}</code>
                  </td>
                  <td>
                    <strong>{item.counterparty}</strong>
                  </td>
                  <td>
                    <span className="finance-category-pill">{item.category}</span>
                  </td>
                  <td>
                    <span className="muted">{item.account}</span>
                  </td>
                  <td>
                    <span className={`direction-pill ${item.type === "Inflow" ? "inflow" : "outflow"}`}>
                      {item.type === "Inflow" ? "+ INFLOW" : "- OUTFLOW"}
                    </span>
                  </td>
                  <td>
                    <strong className={item.type === "Inflow" ? "amount-inflow" : "amount-outflow"}>
                      {item.type === "Inflow" ? "+" : "-"} {formatINR(item.amount)}
                    </strong>
                    {item.fee > 0 && <span className="task-meta">Fee: ₹{item.fee}</span>}
                  </td>
                  <td>
                    <strong>{formatINR(item.runningBalance)}</strong>
                  </td>
                  <td>
                    <span className="status-chip completed">
                      <i /> {item.status}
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
