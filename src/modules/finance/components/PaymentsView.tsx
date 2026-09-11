"use client";

import { useState } from "react";
import { formatINR } from "../finance-data";
import type { PaymentItem, PaymentChannel } from "../types";
import { downloadCsv } from "../../../erp-app";

export interface PaymentsViewProps {
  paymentItems: PaymentItem[];
  onInitiatePayment: (item: Omit<PaymentItem, "id">) => void;
  notify: (msg: string) => void;
}

const CHANNELS: PaymentChannel[] = [
  "HDFC RTGS/NEFT",
  "ICICI Corporate Wire",
  "Razorpay PG",
  "Stripe International",
  "Corporate Card",
  "Escrow Account",
];

export default function PaymentsView({ paymentItems, onInitiatePayment, notify }: PaymentsViewProps) {
  const [directionFilter, setDirectionFilter] = useState<"All" | "Inbound" | "Outbound">("All");
  const [channelFilter, setChannelFilter] = useState<string>("All");
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    counterparty: "",
    purpose: "",
    direction: "Outbound" as "Outbound" | "Inbound",
    channel: CHANNELS[0],
    amount: 100000,
    utrRef: `HDFC${Math.floor(89000000000 + Math.random() * 1000000000)}`,
  });

  const filtered = paymentItems.filter((item) => {
    const matchesDir = directionFilter === "All" || item.direction === directionFilter;
    const matchesChannel = channelFilter === "All" || item.channel === channelFilter;
    return matchesDir && matchesChannel;
  });

  const totalInbound = paymentItems
    .filter((p) => p.direction === "Inbound")
    .reduce((sum, p) => sum + p.amount, 0);

  const totalOutbound = paymentItems
    .filter((p) => p.direction === "Outbound")
    .reduce((sum, p) => sum + p.amount, 0);

  const netCashMovement = totalInbound - totalOutbound;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.counterparty.trim() || !form.purpose.trim()) {
      notify("Please fill in beneficiary and purpose");
      return;
    }

    onInitiatePayment({
      counterparty: form.counterparty,
      purpose: form.purpose,
      direction: form.direction,
      channel: form.channel,
      amount: Number(form.amount),
      fee: form.direction === "Outbound" ? 25 : 0,
      date: new Date().toISOString().replace("T", " ").slice(0, 16),
      status: "Settled",
      utrRef: form.utrRef,
    });

    notify(`${form.direction} payment of ${formatINR(form.amount)} to ${form.counterparty} executed`);
    setShowModal(false);
    setForm({
      counterparty: "",
      purpose: "",
      direction: "Outbound",
      channel: CHANNELS[0],
      amount: 100000,
      utrRef: `HDFC${Math.floor(89000000000 + Math.random() * 1000000000)}`,
    });
  };

  const exportCsv = () => {
    downloadCsv(
      "goa-moments-payment-register.csv",
      ["UTR / Reference", "Counterparty", "Purpose", "Direction", "Channel", "Amount (INR)", "Fee", "Date", "Status"],
      filtered.map((item) => [
        item.utrRef,
        item.counterparty,
        item.purpose,
        item.direction,
        item.channel,
        item.amount,
        item.fee,
        item.date,
        item.status,
      ])
    );
    notify("Payment register exported to CSV");
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">PAYMENT ORCHESTRATION & GATEWAYS</span>
          <h1>Payments & Banking Dispatches</h1>
          <p>
            Real-time management of RTGS corporate transfers, vendor disbursements, payment gateway settlements, and foreign remittances.
          </p>
        </div>
        <div className="page-actions">
          <button className="secondary-btn" onClick={exportCsv}>
            ↓ Export Payment Log (CSV)
          </button>
          <button className="primary-btn" onClick={() => setShowModal(true)}>
            ↗ Initiate Bank Wire / Payment
          </button>
        </div>
      </div>

      {/* Payment Flow KPIs */}
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon finance-icon-green">
            <svg viewBox="0 0 24 24">
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </div>
          <div>
            <span>TOTAL INBOUND SETTLEMENTS</span>
            <strong>{formatINR(totalInbound, true)}</strong>
            <small>Direct wires & online gateway receipts</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-rose">
            <svg viewBox="0 0 24 24">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
          <div>
            <span>TOTAL OUTBOUND DISBURSEMENTS</span>
            <strong>{formatINR(totalOutbound, true)}</strong>
            <small>Partner payouts, leases & marine suppliers</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon finance-icon-gold">
            <svg viewBox="0 0 24 24">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
            </svg>
          </div>
          <div>
            <span>NET CASH MOVEMENT</span>
            <strong className="amount-inflow">{formatINR(netCashMovement, true)}</strong>
            <small className="trend-up">Positive liquidity delta</small>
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
            <span>GATEWAY CLEARING STATUS</span>
            <strong style={{ fontSize: "16px", marginTop: "13px" }}>All Online (0 Err)</strong>
            <small>HDFC, ICICI, Razorpay, Stripe</small>
          </div>
        </article>
      </div>

      {/* Payment Records Panel */}
      <section className="panel">
        <div className="filters">
          <div className="filter-tabs">
            {(["All", "Inbound", "Outbound"] as const).map((dir) => (
              <button
                key={dir}
                className={directionFilter === dir ? "active" : ""}
                onClick={() => setDirectionFilter(dir)}
              >
                {dir === "All" ? "All Payments" : dir === "Inbound" ? "↓ Inbound Inflows" : "↑ Outbound Payouts"}
                <span>
                  {dir === "All" ? paymentItems.length : paymentItems.filter((p) => p.direction === dir).length}
                </span>
              </button>
            ))}
          </div>

          <div className="filters-right-group">
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              aria-label="Filter by Channel"
            >
              <option value="All">All Payment Channels</option>
              {CHANNELS.map((ch) => (
                <option key={ch} value={ch}>
                  {ch}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>UTR Reference ID</th>
                <th>Counterparty / Payee</th>
                <th>Payment Purpose</th>
                <th>Channel</th>
                <th>Direction</th>
                <th>Amount (₹)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.date.split(" ")[0]}</strong>
                    <span className="task-meta">{item.date.split(" ")[1]}</span>
                  </td>
                  <td>
                    <code className="account-code-badge">{item.utrRef}</code>
                  </td>
                  <td>
                    <strong>{item.counterparty}</strong>
                  </td>
                  <td>
                    <span className="muted">{item.purpose}</span>
                  </td>
                  <td>
                    <span className="channel-tag">{item.channel}</span>
                  </td>
                  <td>
                    <span className={`direction-pill ${item.direction === "Inbound" ? "inflow" : "outflow"}`}>
                      {item.direction === "Inbound" ? "↓ Inbound" : "↑ Outbound"}
                    </span>
                  </td>
                  <td>
                    <strong className={item.direction === "Inbound" ? "amount-inflow" : "amount-outflow"}>
                      {item.direction === "Inbound" ? "+" : "-"} {formatINR(item.amount)}
                    </strong>
                    {item.fee > 0 && <span className="task-meta">Fee: ₹{item.fee}</span>}
                  </td>
                  <td>
                    <span className={`status-chip ${item.status === "Settled" ? "completed" : "working"}`}>
                      <i /> {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Initiate Wire / Payment Modal */}
      {showModal && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-head">
              <div>
                <span className="eyebrow">TREASURY DISPATCH</span>
                <h2>Initiate Wire / Electronic Payment</h2>
              </div>
              <button type="button" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="field-grid">
                <label>
                  Payment Direction
                  <select
                    value={form.direction}
                    onChange={(e) => setForm({ ...form, direction: e.target.value as "Outbound" | "Inbound" })}
                  >
                    <option value="Outbound">Outbound (Vendor / Partner Disbursal)</option>
                    <option value="Inbound">Inbound (Manual Client Wire Receipt)</option>
                  </select>
                </label>
                <label>
                  Banking Channel
                  <select
                    value={form.channel}
                    onChange={(e) => setForm({ ...form, channel: e.target.value as PaymentChannel })}
                  >
                    {CHANNELS.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="wide">
                  Beneficiary / Counterparty
                  <input
                    placeholder="e.g. Taj Exotica Goa / Mandovi Marine Logistics"
                    value={form.counterparty}
                    onChange={(e) => setForm({ ...form, counterparty: e.target.value })}
                    required
                  />
                </label>
                <label className="wide">
                  Payment Purpose / Reference Note
                  <input
                    placeholder="e.g. Fortnightly Villa Revenue Share Settlement"
                    value={form.purpose}
                    onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                    required
                  />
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
                  UTR / Reference ID
                  <input
                    value={form.utrRef}
                    onChange={(e) => setForm({ ...form, utrRef: e.target.value })}
                    required
                  />
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Authorize & Dispatch Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
