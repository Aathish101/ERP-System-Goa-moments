"use client";

import { useState } from "react";
import { formatINR } from "../finance-data";
import type { ExpenseItem, ExpenseCategory } from "../types";
import { downloadCsv } from "../../../erp-app";

export interface ExpensesViewProps {
  expenses: ExpenseItem[];
  onAddExpense: (item: ExpenseItem) => void;
  onUpdateApproval: (id: string, status: ExpenseItem["approvalStatus"]) => void;
  notify: (msg: string) => void;
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Property Leases & Maintenance",
  "Yacht & Boat Operations",
  "Fuel & Logistics",
  "Marketing & Influencer Campaigns",
  "Staff Payroll & Retainers",
  "Gourmet Hospitality & Catering",
  "Technology & Software SaaS",
  "Legal, Audit & Compliance",
];

export default function ExpensesView({
  expenses,
  onAddExpense,
  onUpdateApproval,
  notify,
}: ExpensesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [approvalFilter, setApprovalFilter] = useState<string>("All");
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    vendorName: "",
    category: EXPENSE_CATEGORIES[0],
    date: new Date().toISOString().slice(0, 10),
    amount: 75000,
    paymentMethod: "Corporate Current A/C Wire",
    notes: "",
    receiptName: "vendor-receipt-invoice.pdf",
  });

  const filtered = expenses.filter((item) => {
    const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchesApp = approvalFilter === "All" || item.approvalStatus === approvalFilter;
    return matchesCat && matchesApp;
  });

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const pendingApprovalAmount = expenses
    .filter((e) => e.approvalStatus === "Pending Approval")
    .reduce((sum, e) => sum + e.amount, 0);
  const pendingCount = expenses.filter((e) => e.approvalStatus === "Pending Approval").length;
  const taxDeductibleTotal = expenses
    .filter((e) => e.taxDeductible)
    .reduce((sum, e) => sum + e.amount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.vendorName.trim()) {
      notify("Please enter vendor name");
      return;
    }

    const newExpense: ExpenseItem = {
      id: `EXP-2026-${Math.floor(100 + Math.random() * 900)}`,
      expenseRef: `GM-EXP-${Math.floor(4820 + Math.random() * 100)}`,
      vendorName: form.vendorName,
      category: form.category,
      date: form.date,
      amount: Number(form.amount),
      taxDeductible: true,
      paymentMethod: form.paymentMethod,
      approvedBy: "Rohan Sen (CFO)",
      approvalStatus: "Approved",
      receiptAttached: true,
      receiptName: form.receiptName,
      notes: form.notes || "Standard operational expenditure.",
    };

    onAddExpense(newExpense);
    notify(`Expense of ${formatINR(newExpense.amount)} logged for ${newExpense.vendorName}`);
    setShowModal(false);
    setForm({
      vendorName: "",
      category: EXPENSE_CATEGORIES[0],
      date: new Date().toISOString().slice(0, 10),
      amount: 75000,
      paymentMethod: "Corporate Current A/C Wire",
      notes: "",
      receiptName: "vendor-receipt-invoice.pdf",
    });
  };

  const exportCsv = () => {
    downloadCsv(
      "goa-moments-operating-expenses.csv",
      ["Expense Ref", "Vendor Name", "Category", "Date", "Amount (INR)", "Payment Method", "Approval Status", "Approved By", "Notes"],
      filtered.map((e) => [
        e.expenseRef,
        e.vendorName,
        e.category,
        e.date,
        e.amount,
        e.paymentMethod,
        e.approvalStatus,
        e.approvedBy,
        e.notes,
      ])
    );
    notify("Expenses exported to CSV");
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">OPEX & EXPENDITURE CONTROLS</span>
          <h1>Operating Expenses (OPEX)</h1>
          <p>
            Verify vendor invoices, marine operational disbursements, luxury estate leases, and statutory tax-deductible expenditures.
          </p>
        </div>
        <div className="page-actions">
          <button className="secondary-btn" onClick={exportCsv}>
            ↓ Export Expenses (CSV)
          </button>
          <button className="primary-btn" onClick={() => setShowModal(true)}>
            + Log Expense Receipt
          </button>
        </div>
      </div>

      {/* Expense KPIs */}
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon finance-icon-rose">
            <svg viewBox="0 0 24 24">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
          <div>
            <span>TOTAL RECORDED OPEX (MTD)</span>
            <strong>{formatINR(totalExpenses, true)}</strong>
            <small>Across {expenses.length} operating bills</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-gold">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div>
            <span>PENDING CFO APPROVAL</span>
            <strong className={pendingCount ? "danger-text" : ""}>
              {formatINR(pendingApprovalAmount, true)}
            </strong>
            <small>{pendingCount} bills awaiting authorization</small>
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
            <span>TAX DEDUCTIBLE (ITC)</span>
            <strong>{formatINR(taxDeductibleTotal, true)}</strong>
            <small>Eligible for corporate income tax write-off</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-blue">
            <svg viewBox="0 0 24 24">
              <path d="M3 3h18v18H3z" />
              <path d="M3 9h18M9 21V9" />
            </svg>
          </div>
          <div>
            <span>LARGEST COST CENTER</span>
            <strong style={{ fontSize: "15px", marginTop: "13px" }}>Estate Leases (42%)</strong>
            <small>Cavelossim & Candolim flagship villas</small>
          </div>
        </article>
      </div>

      {/* Expenses Table */}
      <section className="panel">
        <div className="filters">
          <div className="filter-tabs">
            {["All", ...EXPENSE_CATEGORIES].map((cat) => (
              <button
                key={cat}
                className={selectedCategory === cat ? "active" : ""}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === "All" ? "All Categories" : cat.split(" ")[0]}
                <span>
                  {cat === "All" ? expenses.length : expenses.filter((e) => e.category === cat).length}
                </span>
              </button>
            ))}
          </div>

          <div className="filters-right-group">
            <select
              value={approvalFilter}
              onChange={(e) => setApprovalFilter(e.target.value)}
              aria-label="Filter by Approval"
            >
              <option value="All">All Approvals</option>
              <option value="Approved">Approved</option>
              <option value="Pending Approval">Pending Approval</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ref ID</th>
                <th>Vendor / Beneficiary</th>
                <th>Expense Category</th>
                <th>Date</th>
                <th>Amount (₹)</th>
                <th>Payment Mode</th>
                <th>Approval State</th>
                <th>Receipt Proof</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <code className="account-code-badge">{item.expenseRef}</code>
                  </td>
                  <td>
                    <strong>{item.vendorName}</strong>
                    <span className="task-meta">{item.notes}</span>
                  </td>
                  <td>
                    <span className="finance-category-pill">{item.category}</span>
                  </td>
                  <td>
                    <span className="muted">{item.date}</span>
                  </td>
                  <td>
                    <strong className="amount-outflow">{formatINR(item.amount)}</strong>
                  </td>
                  <td>
                    <span className="channel-tag">{item.paymentMethod}</span>
                  </td>
                  <td>
                    <span
                      className={`status-chip ${
                        item.approvalStatus === "Approved"
                          ? "completed"
                          : item.approvalStatus === "Pending Approval"
                          ? "review"
                          : "blocked"
                      }`}
                    >
                      <i /> {item.approvalStatus}
                    </span>
                  </td>
                  <td>
                    {item.receiptAttached ? (
                      <span className="receipt-badge" title={item.receiptName}>
                        📎 {item.receiptName || "receipt.pdf"}
                      </span>
                    ) : (
                      <span className="muted">No receipt</span>
                    )}
                  </td>
                  <td>
                    {item.approvalStatus === "Pending Approval" ? (
                      <div className="action-btn-group">
                        <button
                          className="quick-approve-btn"
                          onClick={() => {
                            onUpdateApproval(item.id, "Approved");
                            notify(`Expense ${item.expenseRef} approved by CFO`);
                          }}
                        >
                          Approve
                        </button>
                        <button
                          className="quick-reject-btn"
                          onClick={() => {
                            onUpdateApproval(item.id, "Rejected");
                            notify(`Expense ${item.expenseRef} rejected`);
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="muted">Authorized</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Log Expense Modal */}
      {showModal && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-head">
              <div>
                <span className="eyebrow">OPEX RECORDING</span>
                <h2>Log Operating Expense Receipt</h2>
              </div>
              <button type="button" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="field-grid">
                <label className="wide">
                  Vendor / Payee Name
                  <input
                    placeholder="e.g. Mandovi Marine Logistics / Goa Utilities"
                    value={form.vendorName}
                    onChange={(e) => setForm({ ...form, vendorName: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Expense Category
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as ExpenseCategory })}
                  >
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Amount (₹ INR)
                  <input
                    type="number"
                    min="100"
                    step="500"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                    required
                  />
                </label>
                <label>
                  Date
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Payment Method
                  <select
                    value={form.paymentMethod}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                  >
                    <option value="Corporate Current A/C Wire">Corporate Current A/C Wire</option>
                    <option value="HDFC Corporate Credit Card">HDFC Corporate Credit Card</option>
                    <option value="HDFC BillDesk Autopay">HDFC BillDesk Autopay</option>
                    <option value="UPI Transfer">UPI Transfer</option>
                    <option value="Petty Cash Voucher">Petty Cash Voucher</option>
                  </select>
                </label>
                <label className="wide">
                  Receipt Filename / Reference
                  <input
                    value={form.receiptName}
                    onChange={(e) => setForm({ ...form, receiptName: e.target.value })}
                    required
                  />
                </label>
                <label className="wide">
                  Purpose / Notes
                  <textarea
                    rows={3}
                    placeholder="Describe the operational business purpose for tax audit..."
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Log Expense & Submit for Audit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
