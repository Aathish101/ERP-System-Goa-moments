"use client";

import { useState } from "react";
import { formatINR } from "../finance-data";
import type { FinancialRecord, AccountType } from "../types";
import { downloadCsv } from "../../../erp-app";

export interface FinancialRecordsProps {
  records: FinancialRecord[];
  notify: (msg: string) => void;
}

export default function FinancialRecords({ records, notify }: FinancialRecordsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filtered = records.filter((rec) => {
    const matchesCategory = selectedCategory === "All" || rec.category === selectedCategory;
    const matchesPeriod = selectedPeriod === "All" || rec.fiscalPeriod.includes(selectedPeriod);
    const matchesSearch =
      rec.accountCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.accountName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.subCategory.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesPeriod && matchesSearch;
  });

  const totalDebit = filtered.reduce((sum, r) => sum + r.debit, 0);
  const totalCredit = filtered.reduce((sum, r) => sum + r.credit, 0);
  const totalBalance = filtered.reduce((sum, r) => sum + r.balance, 0);

  const exportCsv = () => {
    downloadCsv(
      "goa-moments-general-ledger-trial-balance.csv",
      ["Account Code", "Account Name", "Category", "Sub-Category", "Debit (INR)", "Credit (INR)", "Balance (INR)", "Period", "Status", "Last Reconciled"],
      filtered.map((r) => [
        r.accountCode,
        r.accountName,
        r.category,
        r.subCategory,
        r.debit,
        r.credit,
        r.balance,
        r.fiscalPeriod,
        r.status,
        r.lastReconciledAt,
      ])
    );
    notify("Trial Balance & General Ledger exported to CSV");
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">CHART OF ACCOUNTS & GENERAL LEDGER</span>
          <h1>Financial Records & Books</h1>
          <p>
            Standard double-entry chart of accounts, master general ledger accounts, trial balance, and audit-verified balances.
          </p>
        </div>
        <div className="page-actions">
          <button className="secondary-btn" onClick={exportCsv}>
            ↓ Export Trial Balance (CSV)
          </button>
        </div>
      </div>

      {/* Trial Balance Audit Reconciliation Badge Bar */}
      <div className="ledger-summary-banner">
        <div className="ledger-sum-item">
          <span>TOTAL DEBIT VALUE</span>
          <strong>{formatINR(totalDebit)}</strong>
        </div>
        <div className="ledger-sum-item">
          <span>TOTAL CREDIT VALUE</span>
          <strong>{formatINR(totalCredit)}</strong>
        </div>
        <div className="ledger-sum-item">
          <span>NET BALANCED ASSETS/EQUITY</span>
          <strong>{formatINR(totalBalance)}</strong>
        </div>
        <div className="ledger-reconciled-pill">
          <span className="check-dot">✓</span>
          <div>
            <strong>Double-Entry Reconciled</strong>
            <small>Audited as per Indian Accounting Standards (Ind AS)</small>
          </div>
        </div>
      </div>

      {/* Filters bar */}
      <section className="panel">
        <div className="filters">
          <div className="filter-tabs">
            {(["All", "Asset", "Liability", "Equity", "Revenue", "Expense"] as const).map((cat) => (
              <button
                key={cat}
                className={selectedCategory === cat ? "active" : ""}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
                <span>
                  {cat === "All" ? records.length : records.filter((r) => r.category === cat).length}
                </span>
              </button>
            ))}
          </div>

          <div className="filters-right-group">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              aria-label="Filter by Period"
            >
              <option value="All">All Fiscal Periods</option>
              <option value="Q3">FY 2025-26 Q3</option>
              <option value="Q2">FY 2025-26 Q2</option>
              <option value="Q1">FY 2025-26 Q1</option>
            </select>

            <input
              type="text"
              placeholder="Search code or account name…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        {/* Ledger Table */}
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Account Name</th>
                <th>Category</th>
                <th>Sub-Classification</th>
                <th>Debit (₹)</th>
                <th>Credit (₹)</th>
                <th>Net Balance (₹)</th>
                <th>Fiscal Period</th>
                <th>Audit Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((record) => (
                <tr key={record.id}>
                  <td>
                    <code className="account-code-badge">{record.accountCode}</code>
                  </td>
                  <td>
                    <strong>{record.accountName}</strong>
                    <span className="task-meta">Reconciled: {record.lastReconciledAt}</span>
                  </td>
                  <td>
                    <span className={`account-type-chip ${record.category.toLowerCase()}`}>
                      {record.category}
                    </span>
                  </td>
                  <td>
                    <span className="muted">{record.subCategory}</span>
                  </td>
                  <td>
                    <strong className={record.debit > 0 ? "debit-val" : "muted"}>
                      {record.debit > 0 ? formatINR(record.debit) : "—"}
                    </strong>
                  </td>
                  <td>
                    <strong className={record.credit > 0 ? "credit-val" : "muted"}>
                      {record.credit > 0 ? formatINR(record.credit) : "—"}
                    </strong>
                  </td>
                  <td>
                    <strong className="balance-bold">{formatINR(record.balance)}</strong>
                  </td>
                  <td>
                    <span className="period-pill">{record.fiscalPeriod}</span>
                  </td>
                  <td>
                    <span
                      className={`status-chip ${
                        record.status === "Audited"
                          ? "completed"
                          : record.status === "Reconciled"
                          ? "working"
                          : "review"
                      }`}
                    >
                      <i /> {record.status}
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
