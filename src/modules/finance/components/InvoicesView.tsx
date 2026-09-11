"use client";

import { useState } from "react";
import { formatINR } from "../finance-data";
import type { InvoiceItem } from "../types";
import { downloadCsv } from "../../../erp-app";

export interface InvoicesViewProps {
  invoices: InvoiceItem[];
  onAddInvoice: (item: InvoiceItem) => void;
  onUpdateInvoiceStatus: (id: string, status: InvoiceItem["status"]) => void;
  notify: (msg: string) => void;
}

export default function InvoicesView({
  invoices,
  onAddInvoice,
  onUpdateInvoiceStatus,
  notify,
}: InvoicesViewProps) {
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceItem | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Create form state
  const [createForm, setCreateForm] = useState({
    invoiceNumber: `GM-INV-2026-${String(invoices.length + 95).padStart(3, "0")}`,
    clientName: "",
    clientEmail: "",
    clientGstin: "",
    billingAddress: "Mumbai, Maharashtra",
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    description: "Exclusive 3-Day Villa Buyout & Yacht Sunset Cruise",
    hsnSac: "998555",
    quantity: 1,
    rate: 650000,
  });

  const filtered = invoices.filter((inv) => statusFilter === "All" || inv.status === statusFilter);

  const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const totalCollected = invoices.reduce((sum, inv) => sum + inv.amountPaid, 0);
  const totalBalanceDue = invoices.reduce((sum, inv) => sum + inv.balanceDue, 0);
  const overdueCount = invoices.filter((inv) => inv.status === "Overdue").length;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.clientName.trim() || !createForm.description.trim()) {
      notify("Please fill in client name and description");
      return;
    }

    const subtotal = createForm.quantity * createForm.rate;
    const taxRate = 18;
    const taxAmount = Math.round(subtotal * 0.18);
    const totalAmount = subtotal + taxAmount;

    const newInv: InvoiceItem = {
      id: `INV-2026-${Math.floor(100 + Math.random() * 900)}`,
      invoiceNumber: createForm.invoiceNumber,
      clientName: createForm.clientName,
      clientEmail: createForm.clientEmail,
      clientGstin: createForm.clientGstin || undefined,
      billingAddress: createForm.billingAddress,
      issueDate: createForm.issueDate,
      dueDate: createForm.dueDate,
      items: [
        {
          description: createForm.description,
          hsnSac: createForm.hsnSac,
          quantity: Number(createForm.quantity),
          rate: Number(createForm.rate),
          amount: subtotal,
        },
      ],
      subtotal,
      taxRate,
      taxAmount,
      totalAmount,
      amountPaid: 0,
      balanceDue: totalAmount,
      status: "Issued",
      notes: "Standard Net 14 payment terms apply.",
    };

    onAddInvoice(newInv);
    notify(`Invoice ${newInv.invoiceNumber} created for ${newInv.clientName}`);
    setShowCreateModal(false);
    setCreateForm({
      invoiceNumber: `GM-INV-2026-${String(invoices.length + 96).padStart(3, "0")}`,
      clientName: "",
      clientEmail: "",
      clientGstin: "",
      billingAddress: "Mumbai, Maharashtra",
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      description: "Exclusive 3-Day Villa Buyout & Yacht Sunset Cruise",
      hsnSac: "998555",
      quantity: 1,
      rate: 650000,
    });
  };

  const exportCsv = () => {
    downloadCsv(
      "goa-moments-gst-invoices.csv",
      ["Invoice #", "Client Name", "Client GSTIN", "Issue Date", "Due Date", "Taxable Value (INR)", "GST 18% (INR)", "Total Value (INR)", "Amount Paid", "Balance Due", "Status"],
      filtered.map((inv) => [
        inv.invoiceNumber,
        inv.clientName,
        inv.clientGstin || "Unregistered",
        inv.issueDate,
        inv.dueDate,
        inv.subtotal,
        inv.taxAmount,
        inv.totalAmount,
        inv.amountPaid,
        inv.balanceDue,
        inv.status,
      ])
    );
    notify("Invoices register exported to CSV");
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">GST BILLING & INVOICING</span>
          <h1>Invoices & Client Billing</h1>
          <p>
            Generate and manage tax-compliant GST invoices (SAC 9985/9963), verify collection statuses, and view interactive invoice documents.
          </p>
        </div>
        <div className="page-actions">
          <button className="secondary-btn" onClick={exportCsv}>
            ↓ Export Invoices (CSV)
          </button>
          <button className="primary-btn" onClick={() => setShowCreateModal(true)}>
            + Create New GST Invoice
          </button>
        </div>
      </div>

      {/* Invoice Overview Metrics */}
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon finance-icon-gold">
            <svg viewBox="0 0 24 24">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <div>
            <span>TOTAL VALUE INVOICED</span>
            <strong>{formatINR(totalInvoiced, true)}</strong>
            <small>Across {invoices.length} corporate & VIP bills</small>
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
            <span>TOTAL COLLECTED</span>
            <strong>{formatINR(totalCollected, true)}</strong>
            <small>Realized in HDFC/ICICI operating accounts</small>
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
            <span>OUTSTANDING BALANCE DUE</span>
            <strong>{formatINR(totalBalanceDue, true)}</strong>
            <small>Pending client collection</small>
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
            <span>OVERDUE INVOICES</span>
            <strong className={overdueCount ? "danger-text" : ""}>{overdueCount}</strong>
            <small>{overdueCount ? "Requires immediate follow-up" : "Zero overdue"}</small>
          </div>
        </article>
      </div>

      {/* Invoice Table Panel */}
      <section className="panel">
        <div className="filters">
          <div className="filter-tabs">
            {["All", "Paid", "Partial", "Issued", "Overdue"].map((status) => (
              <button
                key={status}
                className={statusFilter === status ? "active" : ""}
                onClick={() => setStatusFilter(status)}
              >
                {status}
                <span>
                  {status === "All" ? invoices.length : invoices.filter((i) => i.status === status).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Client / Corporation</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Taxable (₹)</th>
                <th>Total with GST (₹)</th>
                <th>Balance Due</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv) => (
                <tr key={inv.id}>
                  <td>
                    <code className="account-code-badge">{inv.invoiceNumber}</code>
                  </td>
                  <td>
                    <strong>{inv.clientName}</strong>
                    {inv.clientGstin && <span className="task-meta">GSTIN: {inv.clientGstin}</span>}
                  </td>
                  <td>
                    <span className="muted">{inv.issueDate}</span>
                  </td>
                  <td>
                    <strong className={inv.status === "Overdue" ? "danger-text" : ""}>
                      {inv.dueDate}
                    </strong>
                  </td>
                  <td>
                    <span>{formatINR(inv.subtotal)}</span>
                  </td>
                  <td>
                    <strong>{formatINR(inv.totalAmount)}</strong>
                    <span className="task-meta">18% GST: {formatINR(inv.taxAmount)}</span>
                  </td>
                  <td>
                    <strong className={inv.balanceDue > 0 ? "amount-outflow" : "amount-inflow"}>
                      {inv.balanceDue === 0 ? "Settled" : formatINR(inv.balanceDue)}
                    </strong>
                  </td>
                  <td>
                    <span
                      className={`status-chip ${
                        inv.status === "Paid"
                          ? "completed"
                          : inv.status === "Partial"
                          ? "review"
                          : inv.status === "Overdue"
                          ? "blocked"
                          : "working"
                      }`}
                    >
                      <i /> {inv.status}
                    </span>
                  </td>
                  <td>
                    <button className="row-action" onClick={() => setSelectedInvoice(inv)} title="Preview Tax Invoice Document">
                      →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tax Invoice Document Preview Modal */}
      {selectedInvoice && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setSelectedInvoice(null)}>
          <div className="modal invoice-doc-modal">
            <div className="modal-head">
              <div>
                <span className="eyebrow">OFFICIAL TAX INVOICE PREVIEW</span>
                <h2>{selectedInvoice.invoiceNumber}</h2>
              </div>
              <button type="button" onClick={() => setSelectedInvoice(null)}>×</button>
            </div>

            <div className="invoice-paper">
              {/* Company Header */}
              <div className="invoice-doc-header">
                <div>
                  <h3>GOA MOMENTS HOSPITALITY & LUXURY TRAVEL PVT LTD</h3>
                  <p>Villa 4, Riverfront Promenade, Miramar Beach Road, Panaji, Goa 403001</p>
                  <p>
                    <strong>GSTIN:</strong> 30AAACG8912P1Z4 · <strong>PAN:</strong> AAACG8912P · <strong>State Code:</strong> 30 (Goa)
                  </p>
                </div>
                <div className="invoice-badge-box">
                  <span className="doc-type-label">ORIGINAL TAX INVOICE</span>
                  <strong>{selectedInvoice.invoiceNumber}</strong>
                  <small>Date: {selectedInvoice.issueDate}</small>
                  <small>Due: {selectedInvoice.dueDate}</small>
                </div>
              </div>

              {/* Bill To Info */}
              <div className="invoice-billto-grid">
                <div>
                  <span className="mini-label">BILLED TO (CLIENT)</span>
                  <strong>{selectedInvoice.clientName}</strong>
                  <p>{selectedInvoice.billingAddress}</p>
                  {selectedInvoice.clientGstin && <p>GSTIN: {selectedInvoice.clientGstin}</p>}
                  <p>Email: {selectedInvoice.clientEmail}</p>
                </div>
                <div>
                  <span className="mini-label">PAYMENT STATUS</span>
                  <span
                    className={`status-chip ${
                      selectedInvoice.status === "Paid"
                        ? "completed"
                        : selectedInvoice.status === "Overdue"
                        ? "blocked"
                        : "review"
                    }`}
                  >
                    <i /> {selectedInvoice.status}
                  </span>
                  <div style={{ marginTop: "8px" }}>
                    <span>Amount Paid: <b>{formatINR(selectedInvoice.amountPaid)}</b></span>
                    <br />
                    <span>Balance Due: <b>{formatINR(selectedInvoice.balanceDue)}</b></span>
                  </div>
                </div>
              </div>

              {/* Line Items Table */}
              <table className="data-table invoice-items-table">
                <thead>
                  <tr>
                    <th>Item Description</th>
                    <th>HSN / SAC</th>
                    <th>Qty</th>
                    <th>Rate (₹)</th>
                    <th>Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td><strong>{item.description}</strong></td>
                      <td><code>{item.hsnSac}</code></td>
                      <td>{item.quantity}</td>
                      <td>{formatINR(item.rate)}</td>
                      <td><strong>{formatINR(item.amount)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Calculation Summary */}
              <div className="invoice-totals-section">
                <div className="bank-payment-details">
                  <span className="mini-label">WIRE TRANSFER INSTRUCTIONS</span>
                  <p><strong>Bank:</strong> HDFC Bank Ltd (Panaji Main Branch)</p>
                  <p><strong>A/C Name:</strong> Goa Moments Hospitality Pvt Ltd</p>
                  <p><strong>A/C No:</strong> 50200088192019 · <strong>IFSC:</strong> HDFC0000088</p>
                </div>
                <div className="totals-calc-box">
                  <div className="total-row">
                    <span>Taxable Subtotal:</span>
                    <strong>{formatINR(selectedInvoice.subtotal)}</strong>
                  </div>
                  <div className="total-row">
                    <span>Integrated GST (IGST 18%):</span>
                    <strong>{formatINR(selectedInvoice.taxAmount)}</strong>
                  </div>
                  <div className="total-row grand-total">
                    <span>Grand Total:</span>
                    <strong>{formatINR(selectedInvoice.totalAmount)}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  window.print();
                  notify("Invoice sent to print queue / PDF generator");
                }}
              >
                🖶 Print / Save PDF
              </button>
              {selectedInvoice.status !== "Paid" && (
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => {
                    onUpdateInvoiceStatus(selectedInvoice.id, "Paid");
                    setSelectedInvoice({ ...selectedInvoice, status: "Paid", amountPaid: selectedInvoice.totalAmount, balanceDue: 0 });
                    notify(`Invoice ${selectedInvoice.invoiceNumber} marked as Paid in full`);
                  }}
                >
                  ✓ Mark as Paid in Full
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create New Invoice Modal */}
      {showCreateModal && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowCreateModal(false)}>
          <div className="modal">
            <div className="modal-head">
              <div>
                <span className="eyebrow">GST TAX INVOICE</span>
                <h2>Generate New GST Invoice</h2>
              </div>
              <button type="button" onClick={() => setShowCreateModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateSubmit}>
              <div className="field-grid">
                <label>
                  Invoice Number
                  <input
                    value={createForm.invoiceNumber}
                    onChange={(e) => setCreateForm({ ...createForm, invoiceNumber: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Issue Date
                  <input
                    type="date"
                    value={createForm.issueDate}
                    onChange={(e) => setCreateForm({ ...createForm, issueDate: e.target.value })}
                    required
                  />
                </label>
                <label className="wide">
                  Client / Company Name
                  <input
                    placeholder="e.g. Goldman Sachs India / Singhania Family"
                    value={createForm.clientName}
                    onChange={(e) => setCreateForm({ ...createForm, clientName: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Client Email
                  <input
                    type="email"
                    placeholder="finance@client.com"
                    value={createForm.clientEmail}
                    onChange={(e) => setCreateForm({ ...createForm, clientEmail: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Client GSTIN (Optional for B2B)
                  <input
                    placeholder="e.g. 27AAACG8912P1Z4"
                    value={createForm.clientGstin}
                    onChange={(e) => setCreateForm({ ...createForm, clientGstin: e.target.value })}
                  />
                </label>
                <label className="wide">
                  Billing Address
                  <input
                    value={createForm.billingAddress}
                    onChange={(e) => setCreateForm({ ...createForm, billingAddress: e.target.value })}
                    required
                  />
                </label>
                <label className="wide">
                  Item Description
                  <input
                    value={createForm.description}
                    onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                    required
                  />
                </label>
                <label>
                  HSN / SAC Code
                  <input
                    value={createForm.hsnSac}
                    onChange={(e) => setCreateForm({ ...createForm, hsnSac: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Rate / Price (₹)
                  <input
                    type="number"
                    min="1000"
                    step="1000"
                    value={createForm.rate}
                    onChange={(e) => setCreateForm({ ...createForm, rate: Number(e.target.value) })}
                    required
                  />
                </label>
                <label>
                  Payment Due Date
                  <input
                    type="date"
                    value={createForm.dueDate}
                    onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
                    required
                  />
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Generate & Store Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
