"use client";

import { useState } from "react";
import { formatINR } from "../finance-data";
import type { RevenueItem, RevenueStreamCategory } from "../types";
import { downloadCsv } from "../../../erp-app";

export interface RevenueViewProps {
  revenueItems: RevenueItem[];
  onAddRevenue: (item: Omit<RevenueItem, "id">) => void;
  notify: (msg: string) => void;
}

const CATEGORIES: RevenueStreamCategory[] = [
  "Luxury Villa Rentals",
  "Yacht & Catamaran Charters",
  "Bespoke Beach Experiences",
  "Corporate & MICE Retreats",
  "VIP Concierge Services",
];

export default function RevenueView({ revenueItems, onAddRevenue, notify }: RevenueViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State for modal
  const [form, setForm] = useState({
    bookingRef: `GM-BK-${Math.floor(8820 + Math.random() * 100)}`,
    clientName: "",
    category: CATEGORIES[0],
    date: new Date().toISOString().slice(0, 10),
    grossAmount: 500000,
    paymentMethod: "HDFC Bank Wire",
    status: "Collected" as RevenueItem["status"],
  });

  const filtered = revenueItems.filter((item) => {
    const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;
    return matchesCat && matchesStatus;
  });

  const totalGross = filtered.reduce((sum, item) => sum + item.grossAmount, 0);
  const totalNet = filtered.reduce((sum, item) => sum + item.netRevenue, 0);
  const totalTax = filtered.reduce((sum, item) => sum + item.taxAmount, 0);
  const avgBooking = filtered.length ? Math.round(totalGross / filtered.length) : 0;
  const collectedPct = totalGross ? Math.round((revenueItems.filter(r => r.status === "Collected").reduce((s, r) => s + r.grossAmount, 0) / totalGross) * 100) : 100;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientName.trim()) {
      notify("Please enter a client name");
      return;
    }
    const fee = Math.round(form.grossAmount * 0.03); // 3% platform handling
    const tax = Math.round(form.grossAmount * 0.18); // 18% GST
    const net = form.grossAmount - fee;

    onAddRevenue({
      bookingRef: form.bookingRef,
      clientName: form.clientName,
      category: form.category,
      date: form.date,
      grossAmount: Number(form.grossAmount),
      platformFee: fee,
      taxAmount: tax,
      netRevenue: net,
      paymentMethod: form.paymentMethod,
      status: form.status,
    });

    notify(`Revenue of ${formatINR(form.grossAmount)} logged for ${form.clientName}`);
    setShowAddModal(false);
    setForm({
      bookingRef: `GM-BK-${Math.floor(8900 + Math.random() * 100)}`,
      clientName: "",
      category: CATEGORIES[0],
      date: new Date().toISOString().slice(0, 10),
      grossAmount: 500000,
      paymentMethod: "HDFC Bank Wire",
      status: "Collected",
    });
  };

  const exportCsv = () => {
    downloadCsv(
      "goa-moments-revenue-register.csv",
      ["Booking Ref", "Client Name", "Revenue Stream", "Date", "Gross Amount (INR)", "Platform Fee", "GST Tax (18%)", "Net Revenue (INR)", "Payment Method", "Collection Status"],
      filtered.map((item) => [
        item.bookingRef,
        item.clientName,
        item.category,
        item.date,
        item.grossAmount,
        item.platformFee,
        item.taxAmount,
        item.netRevenue,
        item.paymentMethod,
        item.status,
      ])
    );
    notify("Revenue register exported to CSV");
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">REVENUE INFLOWS & COLLECTIONS</span>
          <h1>Revenue & Booking Inflows</h1>
          <p>
            Real-time tracking of luxury villa buyouts, yacht charters, bespoke excursions, and corporate event receipts.
          </p>
        </div>
        <div className="page-actions">
          <button className="secondary-btn" onClick={exportCsv}>
            ↓ Export Revenue CSV
          </button>
          <button className="primary-btn" onClick={() => setShowAddModal(true)}>
            + Record New Revenue
          </button>
        </div>
      </div>

      {/* Revenue Summary Stats */}
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon finance-icon-gold">
            <svg viewBox="0 0 24 24">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
            </svg>
          </div>
          <div>
            <span>TOTAL GROSS BOOKINGS (GBV)</span>
            <strong>{formatINR(totalGross, true)}</strong>
            <small>Across {filtered.length} client experiences</small>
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
            <span>NET REALIZED REVENUE</span>
            <strong>{formatINR(totalNet, true)}</strong>
            <small>Excluding platform fees & partner share</small>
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
            <span>AVERAGE BOOKING VALUE</span>
            <strong>{formatINR(avgBooking, true)}</strong>
            <small>High Net Worth & Corporate Retreats</small>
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
            <span>COLLECTION SUCCESS RATE</span>
            <strong>{collectedPct}%</strong>
            <small>GST Output Liability: {formatINR(totalTax, true)}</small>
          </div>
        </article>
      </div>

      {/* Revenue Filter Tabs & Table */}
      <section className="panel">
        <div className="filters">
          <div className="filter-tabs">
            {["All", ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                className={selectedCategory === cat ? "active" : ""}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === "All" ? "All Streams" : cat.replace(" Rentals", "").replace(" Charters", "")}
                <span>
                  {cat === "All" ? revenueItems.length : revenueItems.filter((r) => r.category === cat).length}
                </span>
              </button>
            ))}
          </div>

          <div className="filters-right-group">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              aria-label="Filter by Status"
            >
              <option value="All">All Collection Statuses</option>
              <option value="Collected">Collected</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Pending Collection">Pending Collection</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking Ref</th>
                <th>Client / Organization</th>
                <th>Revenue Category</th>
                <th>Date</th>
                <th>Gross (₹)</th>
                <th>Net Revenue (₹)</th>
                <th>Payment Channel</th>
                <th>Collection Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <code className="account-code-badge">{item.bookingRef}</code>
                  </td>
                  <td>
                    <strong>{item.clientName}</strong>
                  </td>
                  <td>
                    <span className="finance-category-pill">{item.category}</span>
                  </td>
                  <td>
                    <span className="muted">{item.date}</span>
                  </td>
                  <td>
                    <strong>{formatINR(item.grossAmount)}</strong>
                    <span className="task-meta">GST: {formatINR(item.taxAmount)}</span>
                  </td>
                  <td>
                    <strong className="amount-inflow">{formatINR(item.netRevenue)}</strong>
                  </td>
                  <td>
                    <span className="channel-tag">{item.paymentMethod}</span>
                  </td>
                  <td>
                    <span
                      className={`status-chip ${
                        item.status === "Collected"
                          ? "completed"
                          : item.status === "Partially Paid"
                          ? "review"
                          : "blocked"
                      }`}
                    >
                      <i /> {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Record New Revenue Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowAddModal(false)}>
          <div className="modal">
            <div className="modal-head">
              <div>
                <span className="eyebrow">REVENUE INTAKE</span>
                <h2>Record Booking Revenue</h2>
              </div>
              <button type="button" onClick={() => setShowAddModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="field-grid">
                <label>
                  Booking Reference
                  <input
                    value={form.bookingRef}
                    onChange={(e) => setForm({ ...form, bookingRef: e.target.value })}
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
                <label className="wide">
                  Client / Organization Name
                  <input
                    placeholder="e.g. Bain Corporate Retreat / Oberoi VIP Group"
                    value={form.clientName}
                    onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Revenue Stream Category
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as RevenueStreamCategory })}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Gross Amount (₹ INR)
                  <input
                    type="number"
                    min="1000"
                    step="1000"
                    value={form.grossAmount}
                    onChange={(e) => setForm({ ...form, grossAmount: Number(e.target.value) })}
                    required
                  />
                </label>
                <label>
                  Payment Channel
                  <select
                    value={form.paymentMethod}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                  >
                    <option value="HDFC RTGS Transfer">HDFC RTGS Transfer</option>
                    <option value="ICICI Corporate Wire">ICICI Corporate Wire</option>
                    <option value="Razorpay Corporate Card">Razorpay Corporate Card</option>
                    <option value="Razorpay UPI Autopay">Razorpay UPI Autopay</option>
                    <option value="Stripe International Forex">Stripe International Forex</option>
                  </select>
                </label>
                <label>
                  Collection Status
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as RevenueItem["status"] })}
                  >
                    <option value="Collected">Collected</option>
                    <option value="Partially Paid">Partially Paid</option>
                    <option value="Pending Collection">Pending Collection</option>
                  </select>
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Record Revenue & Store
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
