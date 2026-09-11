import React, { FormEvent, useEffect, useRef, useState } from "react";
import { toCsv } from "./lib/csv";

// Finance Data & Types
import {
  initialBankAccounts,
  initialFinancialRecords,
  initialRevenueItems,
  initialPaymentItems,
  initialInvoices,
  initialExpenses,
  initialPartnerPayouts,
  initialReceivables,
  initialPayables,
  initialProfitLoss,
  initialTransactions,
  initialReports,
  initialFinanceAttendance,
  initialFinanceTasks,
  initialFinanceUser,
  formatINR,
} from "./modules/finance/finance-data";

import type {
  FinancialRecord,
  RevenueItem,
  PaymentItem,
  InvoiceItem,
  ExpenseItem,
  PartnerPayout,
  ReceivableItem,
  PayableItem,
  ProfitLossStatement,
  TransactionItem,
  FinanceReport,
  FinanceAttendanceRecord,
  FinanceTaskItem,
  FinanceUserProfile,
} from "./modules/finance/types";

// Finance Components
import FinancialOverview from "./modules/finance/components/FinancialOverview";
import FinancialRecords from "./modules/finance/components/FinancialRecords";
import RevenueView from "./modules/finance/components/RevenueView";
import PaymentsView from "./modules/finance/components/PaymentsView";
import InvoicesView from "./modules/finance/components/InvoicesView";
import ExpensesView from "./modules/finance/components/ExpensesView";
import PartnerPaymentsView from "./modules/finance/components/PartnerPaymentsView";
import ReceivablesView from "./modules/finance/components/ReceivablesView";
import PayablesView from "./modules/finance/components/PayablesView";
import ProfitLossView from "./modules/finance/components/ProfitLossView";
import TransactionsView from "./modules/finance/components/TransactionsView";
import FinancialReportsView from "./modules/finance/components/FinancialReportsView";
import FinanceAttendanceView from "./modules/finance/components/FinanceAttendanceView";
import FinanceTasksView from "./modules/finance/components/FinanceTasksView";
import FinanceProfileView from "./modules/finance/components/FinanceProfileView";

// Legacy exports preserved for external modules compatibility
export type Department = "Development" | "BPO" | "Documentation" | "Marketing" | "Finance";
export type Role = "DM" | "GM" | "LEAD" | "EMPLOYEE" | "CFO";
export type User = {
  id: string; username?: string; name: string; role: Role; title: string;
  primaryDepartment: Department | null; initials: string; departments: Department[];
  profileImageUrl: string | null;
};
export type Task = {
  id: number; title: string; description: string; department: Department; assigneeId: string;
  assigneeName: string; assigneeInitials: string; assignedById: string; assignedByName: string;
  dueAt: string; priority: "Low" | "Medium" | "High" | "Urgent";
  status: "To do" | "In progress" | "Review" | "Blocked" | "Completed";
  progress: number; latestUpdate: string; createdAt: string; updatedAt: string; completedAt: string | null;
};
export type Attendance = {
  id: number; userId: string; name: string; initials: string; title: string; department: Department | null;
  workDate: string; clockIn: string; clockOut: string | null;
};
export type DepartmentSummary = {
  department: Department; lead: string; teamSize: number; present: number; working: number;
  activeTasks: number; completedTasks: number; averageProgress: number; blockedTasks: number;
  reviewTasks: number; overdueTasks: number;
  currentWork: Array<{ title: string; status: string; progress: number }>;
};
export type Activity = { type: "task" | "attendance"; occurred_at: string; actor: string; detail: string; subject: string; department: Department | null; state: string };
export type ERPData = {
  user: User;
  permissions: { leadership: boolean; canAssign: boolean; canViewReports: boolean; scope: "company" | "department" | "self" };
  today: string;
  tasks: Task[];
  attendance: Attendance[];
  ownAttendance: Attendance | null;
  people: User[];
  directory: User[];
  departmentSummaries: DepartmentSummary[];
  activity: Activity[];
};

export const departmentTone: Record<Department, string> = {
  Development: "blue", BPO: "violet", Documentation: "cyan", Marketing: "rose", Finance: "gold",
};

// 15 Finance Features grouped in clean sidebar categories
const navGroups = [
  {
    title: "FINANCIAL COMMAND",
    items: [
      { label: "Financial overview", icon: "overview" },
      { label: "Financial records", icon: "records" },
      { label: "Transactions", icon: "transaction" },
    ],
  },
  {
    title: "MONEY & REVENUE",
    items: [
      { label: "Revenue", icon: "revenue" },
      { label: "Invoices", icon: "invoice" },
      { label: "Receivable", icon: "receivable" },
    ],
  },
  {
    title: "PAYMENTS & OUTFLOWS",
    items: [
      { label: "Payments", icon: "payment" },
      { label: "Expenses", icon: "expense" },
      { label: "Partner payments", icon: "partner" },
      { label: "Payables", icon: "payable" },
    ],
  },
  {
    title: "ACCOUNTING & ANALYTICS",
    items: [
      { label: "Profits & loss", icon: "profitLoss" },
      { label: "Financial reports", icon: "reports" },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      { label: "Tasks", icon: "tasks" },
      { label: "Attendance", icon: "attendance" },
      { label: "My profile", icon: "profile" },
    ],
  },
] as const;

export default function ERPApp() {
  // Navigation & UI State
  const [page, setPage] = useState("Financial overview");
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState("");

  // Master Financial State
  const [bankAccounts] = useState(initialBankAccounts);
  const [records] = useState<FinancialRecord[]>(initialFinancialRecords);
  const [revenueItems, setRevenueItems] = useState<RevenueItem[]>(initialRevenueItems);
  const [paymentItems, setPaymentItems] = useState<PaymentItem[]>(initialPaymentItems);
  const [invoices, setInvoices] = useState<InvoiceItem[]>(initialInvoices);
  const [expenses, setExpenses] = useState<ExpenseItem[]>(initialExpenses);
  const [partnerPayouts, setPartnerPayouts] = useState<PartnerPayout[]>(initialPartnerPayouts);
  const [receivables, setReceivables] = useState<ReceivableItem[]>(initialReceivables);
  const [payables, setPayables] = useState<PayableItem[]>(initialPayables);
  const [profitLoss] = useState<ProfitLossStatement>(initialProfitLoss);
  const [transactions, setTransactions] = useState<TransactionItem[]>(initialTransactions);
  const [reports] = useState<FinanceReport[]>(initialReports);
  const [attendance, setAttendance] = useState<FinanceAttendanceRecord[]>(initialFinanceAttendance);
  const [tasks, setTasks] = useState<FinanceTaskItem[]>(initialFinanceTasks);
  const [user] = useState<FinanceUserProfile>(initialFinanceUser);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  };

  const goTo = (target: string) => {
    setPage(target);
    setMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // State Action Handlers
  const handleAddRevenue = (item: Omit<RevenueItem, "id">) => {
    const newItem: RevenueItem = {
      ...item,
      id: `REV-2026-${Math.floor(100 + Math.random() * 900)}`,
    };
    setRevenueItems((prev) => [newItem, ...prev]);

    // Also record an inflow in transactions
    const newTxn: TransactionItem = {
      id: `TXN-${Math.floor(9100 + Math.random() * 100)}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      refNumber: newItem.bookingRef,
      counterparty: newItem.clientName,
      type: "Inflow",
      category: newItem.category,
      account: "HDFC Corporate Operating",
      amount: newItem.grossAmount,
      fee: newItem.platformFee,
      runningBalance: (transactions[0]?.runningBalance || 28450000) + newItem.grossAmount,
      status: "Completed",
    };
    setTransactions((prev) => [newTxn, ...prev]);
  };

  const handleInitiatePayment = (item: Omit<PaymentItem, "id">) => {
    const newItem: PaymentItem = {
      ...item,
      id: `PAY-2026-${Math.floor(110 + Math.random() * 900)}`,
    };
    setPaymentItems((prev) => [newItem, ...prev]);

    const newTxn: TransactionItem = {
      id: `TXN-${Math.floor(9100 + Math.random() * 100)}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      refNumber: newItem.utrRef,
      counterparty: newItem.counterparty,
      type: newItem.direction === "Inbound" ? "Inflow" : "Outflow",
      category: newItem.purpose,
      account: newItem.channel.includes("ICICI") ? "ICICI Treasury Reserve" : "HDFC Corporate Operating",
      amount: newItem.amount,
      fee: newItem.fee,
      runningBalance:
        (transactions[0]?.runningBalance || 28450000) +
        (newItem.direction === "Inbound" ? newItem.amount : -newItem.amount),
      status: "Completed",
    };
    setTransactions((prev) => [newTxn, ...prev]);
  };

  const handleAddInvoice = (item: InvoiceItem) => {
    setInvoices((prev) => [item, ...prev]);
    // Also record in Receivables if unpaid
    if (item.balanceDue > 0) {
      const newRec: ReceivableItem = {
        id: `REC-${Math.floor(10 + Math.random() * 90)}`,
        clientName: item.clientName,
        clientType: "Corporate Client",
        invoiceRef: item.invoiceNumber,
        amountDue: item.balanceDue,
        issueDate: item.issueDate,
        dueDate: item.dueDate,
        agingBucket: "Current (0-30 Days)",
        daysOverdue: 0,
        reminderStatus: "Initial Sent",
        contactPerson: "Billing Contact",
        contactPhone: "+91 98200 44102",
      };
      setReceivables((prev) => [newRec, ...prev]);
    }
  };

  const handleUpdateInvoiceStatus = (id: string, newStatus: InvoiceItem["status"]) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id
          ? {
              ...inv,
              status: newStatus,
              amountPaid: newStatus === "Paid" ? inv.totalAmount : inv.amountPaid,
              balanceDue: newStatus === "Paid" ? 0 : inv.balanceDue,
            }
          : inv
      )
    );
  };

  const handleAddExpense = (item: ExpenseItem) => {
    setExpenses((prev) => [item, ...prev]);
    const newTxn: TransactionItem = {
      id: `TXN-${Math.floor(9100 + Math.random() * 100)}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      refNumber: item.expenseRef,
      counterparty: item.vendorName,
      type: "Outflow",
      category: item.category,
      account: "HDFC Corporate Operating",
      amount: item.amount,
      fee: 0,
      runningBalance: (transactions[0]?.runningBalance || 28450000) - item.amount,
      status: "Completed",
    };
    setTransactions((prev) => [newTxn, ...prev]);
  };

  const handleUpdateApproval = (id: string, status: ExpenseItem["approvalStatus"]) => {
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, approvalStatus: status, approvedBy: "Rohan Sen (CFO)" } : e))
    );
  };

  const handleReleasePayout = (id: string) => {
    const utr = `HDFC${Math.floor(89200000000 + Math.random() * 1000000000)}`;
    const payout = partnerPayouts.find((p) => p.id === id);
    if (!payout) return;

    setPartnerPayouts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              payoutStatus: "Released",
              releasedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
              utrRef: utr,
            }
          : p
      )
    );

    const newTxn: TransactionItem = {
      id: `TXN-${Math.floor(9100 + Math.random() * 100)}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      refNumber: utr,
      counterparty: payout.partnerName,
      type: "Outflow",
      category: "Partner Payout",
      account: "HDFC Corporate Operating",
      amount: payout.netPayable,
      fee: 35,
      runningBalance: (transactions[0]?.runningBalance || 28450000) - payout.netPayable,
      status: "Completed",
    };
    setTransactions((prev) => [newTxn, ...prev]);
  };

  const handleBatchReleaseDue = () => {
    const due = partnerPayouts.filter((p) => p.payoutStatus === "Due for Release");
    if (!due.length) return;

    const nowStr = new Date().toISOString().replace("T", " ").slice(0, 16);
    const updated = partnerPayouts.map((p) => {
      if (p.payoutStatus === "Due for Release") {
        return {
          ...p,
          payoutStatus: "Released" as const,
          releasedAt: nowStr,
          utrRef: `HDFC${Math.floor(89200000000 + Math.random() * 1000000000)}`,
        };
      }
      return p;
    });
    setPartnerPayouts(updated);

    // Record transactions
    const totalReleasedAmount = due.reduce((s, p) => s + p.netPayable, 0);
    const newTxn: TransactionItem = {
      id: `TXN-${Math.floor(9100 + Math.random() * 100)}`,
      timestamp: nowStr,
      refNumber: `BATCH_RELEASE_PTR_${Math.floor(100 + Math.random() * 900)}`,
      counterparty: `Batch Partner Settlement (${due.length} Partners)`,
      type: "Outflow",
      category: "Partner Payouts",
      account: "HDFC Corporate Operating",
      amount: totalReleasedAmount,
      fee: due.length * 25,
      runningBalance: (transactions[0]?.runningBalance || 28450000) - totalReleasedAmount,
      status: "Completed",
    };
    setTransactions((prev) => [newTxn, ...prev]);
  };

  const handleUpdateReminder = (id: string, newStatus: ReceivableItem["reminderStatus"]) => {
    setReceivables((prev) => prev.map((r) => (r.id === id ? { ...r, reminderStatus: newStatus } : r)));
  };

  const handleDisbursePayable = (id: string) => {
    const item = payables.find((p) => p.id === id);
    if (!item) return;

    setPayables((prev) => prev.filter((p) => p.id !== id));
    const utr = `HDFC${Math.floor(88100000000 + Math.random() * 1000000000)}`;

    const newTxn: TransactionItem = {
      id: `TXN-${Math.floor(9100 + Math.random() * 100)}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      refNumber: utr,
      counterparty: item.vendorName,
      type: "Outflow",
      category: item.vendorCategory,
      account: "HDFC Corporate Operating",
      amount: item.amountDue - item.earlyDiscountAmount,
      fee: 25,
      runningBalance: (transactions[0]?.runningBalance || 28450000) - (item.amountDue - item.earlyDiscountAmount),
      status: "Completed",
    };
    setTransactions((prev) => [newTxn, ...prev]);
  };

  const handleClockToggle = () => {
    setAttendance((prev) =>
      prev.map((r) => {
        if (r.userId === user.id) {
          if (!r.clockOut) {
            return { ...r, clockOut: new Date().toISOString(), status: "Completed" };
          } else {
            return { ...r, clockIn: new Date().toISOString(), clockOut: null, status: "Working" };
          }
        }
        return r;
      })
    );
  };

  const handleAddTask = (newTask: Omit<FinanceTaskItem, "id">) => {
    const id = tasks.length ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
    setTasks((prev) => [{ ...newTask, id }, ...prev]);
  };

  const handleUpdateTask = (id: number, updates: Partial<FinanceTaskItem>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  return (
    <div className="erp-shell">
      {/* Sidebar Navigation */}
      <aside className={`sidebar ${menu ? "open" : ""}`}>
        <Brand />

        <div className="sidebar-scrollable-nav" style={{ overflowY: "auto", flex: 1, paddingRight: "4px" }}>
          {navGroups.map((group) => (
            <div key={group.title}>
              <div className="sidebar-group-label">{group.title}</div>
              <nav className="sidebar-nav">
                {group.items.map((item) => (
                  <button
                    key={item.label}
                    className={page.toLowerCase() === item.label.toLowerCase() ? "active" : ""}
                    onClick={() => goTo(item.label)}
                  >
                    <NavIcon name={item.icon} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          ))}
        </div>

        <div className="sidebar-foot">
          <div className="scope-card">
            <span>FINANCE & TREASURY</span>
            <strong>Live Capital Engine</strong>
            <small>Money · Payments · P&L · Audit</small>
          </div>
          <button className="signout" onClick={() => notify("Authenticated as Chief Financial Officer (CFO)")}>
            <NavIcon name="shield" /> CFO Signatory Active
          </button>
        </div>
      </aside>

      {/* Main Workspace App Area */}
      <section className="app-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-btn" aria-label="Open menu" onClick={() => setMenu(!menu)}>
              <NavIcon name="menu" />
            </button>
            <div>
              <span className="crumb">GOA MOMENTS ERP · FINANCE DEPARTMENT</span>
              <strong style={{ textTransform: "capitalize" }}>{page}</strong>
            </div>
          </div>
          <div className="topbar-right">
            <div className="live-dot">
              <i /> Live Treasury Sync
            </div>
            <div className="top-profile" onClick={() => goTo("My profile")} style={{ cursor: "pointer" }}>
              <span className="avatar gold">{user.initials}</span>
              <div>
                <strong>{user.name}</strong>
                <span>{user.title}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="main">
          {page === "Financial overview" && (
            <FinancialOverview
              bankAccounts={bankAccounts}
              revenueItems={revenueItems}
              paymentItems={paymentItems}
              invoices={invoices}
              partnerPayouts={partnerPayouts}
              receivables={receivables}
              payables={payables}
              profitLoss={profitLoss}
              transactions={transactions}
              goTo={goTo}
              openCreateInvoice={() => goTo("Invoices")}
              openLogExpense={() => goTo("Expenses")}
              openInitiatePayment={() => goTo("Payments")}
              openReleasePayouts={() => goTo("Partner payments")}
            />
          )}

          {page === "Financial records" && (
            <FinancialRecords records={records} notify={notify} />
          )}

          {page === "Revenue" && (
            <RevenueView
              revenueItems={revenueItems}
              onAddRevenue={handleAddRevenue}
              notify={notify}
            />
          )}

          {page === "Payments" && (
            <PaymentsView
              paymentItems={paymentItems}
              onInitiatePayment={handleInitiatePayment}
              notify={notify}
            />
          )}

          {page === "Invoices" && (
            <InvoicesView
              invoices={invoices}
              onAddInvoice={handleAddInvoice}
              onUpdateInvoiceStatus={handleUpdateInvoiceStatus}
              notify={notify}
            />
          )}

          {page === "Expenses" && (
            <ExpensesView
              expenses={expenses}
              onAddExpense={handleAddExpense}
              onUpdateApproval={handleUpdateApproval}
              notify={notify}
            />
          )}

          {page === "Partner payments" && (
            <PartnerPaymentsView
              partnerPayouts={partnerPayouts}
              onReleasePayout={handleReleasePayout}
              onBatchReleaseDue={handleBatchReleaseDue}
              notify={notify}
            />
          )}

          {page === "Receivable" && (
            <ReceivablesView
              receivables={receivables}
              onUpdateReminder={handleUpdateReminder}
              notify={notify}
            />
          )}

          {page === "Payables" && (
            <PayablesView
              payables={payables}
              onDisbursePayable={handleDisbursePayable}
              notify={notify}
            />
          )}

          {page === "Profits & loss" && (
            <ProfitLossView profitLoss={profitLoss} notify={notify} />
          )}

          {page === "Transactions" && (
            <TransactionsView transactions={transactions} notify={notify} />
          )}

          {page === "Financial reports" && (
            <FinancialReportsView
              reports={reports}
              profitLoss={profitLoss}
              records={records}
              partnerPayouts={partnerPayouts}
              receivables={receivables}
              payables={payables}
              transactions={transactions}
              notify={notify}
            />
          )}

          {page === "Attendance" && (
            <FinanceAttendanceView
              attendanceRecords={attendance}
              currentUser={user}
              onClockToggle={handleClockToggle}
              notify={notify}
            />
          )}

          {page === "Tasks" && (
            <FinanceTasksView
              tasks={tasks}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              notify={notify}
            />
          )}

          {page === "My profile" && (
            <FinanceProfileView user={user} notify={notify} />
          )}
        </main>
      </section>

      {/* Mobile Drawer Overlay */}
      {menu && <div className="mobile-overlay" onClick={() => setMenu(false)} />}

      {/* Toast Notification Alert */}
      {toast && (
        <div className="toast">
          <span>✓</span> {toast}
        </div>
      )}
    </div>
  );
}

// Brand Component
function Brand() {
  return (
    <div className="brand">
      <img src="/goa-moments-logo.png?v=transparent-20260811" alt="Goa Moments" />
      <div>
        <strong>GOA MOMENTS</strong>
        <span>FINANCE & TREASURY ERP</span>
      </div>
    </div>
  );
}

// Reusable ERP UI Components preserved for styling & submodules
export function PageHead({
  kicker,
  title,
  text,
  children,
}: {
  kicker: string;
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        <span className="eyebrow">{kicker}</span>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}

export function PanelHead({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="panel-head">
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      {children}
    </div>
  );
}

export function Stat({
  label,
  value,
  note,
  icon,
  compact,
}: {
  label: string;
  value: string;
  note: string;
  icon: string;
  compact?: boolean;
}) {
  return (
    <article className="stat-card">
      <div className="stat-icon">
        <NavIcon name={icon} />
      </div>
      <div>
        <span>{label}</span>
        <strong className={compact ? "compact" : ""}>{value}</strong>
        <small>{note}</small>
      </div>
    </article>
  );
}

export function Kpi({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="kpi">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function Progress({ value, simple }: { value: number; simple?: boolean }) {
  return (
    <div className={`progress ${simple ? "simple" : ""}`}>
      <div>
        <i style={{ width: `${value}%` }} />
      </div>
      {!simple && <strong>{value}%</strong>}
    </div>
  );
}

export function Avatar({
  user,
}: {
  user: Pick<User, "initials" | "name" | "primaryDepartment" | "role" | "profileImageUrl">;
}) {
  const tone = user.primaryDepartment ? departmentTone[user.primaryDepartment] : "gold";
  return (
    <span className={`avatar ${tone}`} title={user.name}>
      {user.initials}
    </span>
  );
}

export function DepartmentChip({ department }: { department: Department }) {
  return <span className={`department-chip ${departmentTone[department]}`}>{department}</span>;
}

export function RoleChip({ role }: { role: Role }) {
  return (
    <span className={`role-chip ${role.toLowerCase()}`}>
      {role === "EMPLOYEE" ? "Employee" : role === "LEAD" ? "Lead" : role}
    </span>
  );
}

export function StatusChip({ status }: { status: string }) {
  return (
    <span className={`status-chip ${status.toLowerCase().replaceAll(" ", "-")}`}>
      <i /> {status}
    </span>
  );
}

export function ActivityRow({ item }: { item: Activity }) {
  return (
    <div className="activity-row">
      <span className={`activity-icon ${item.type}`}>
        <NavIcon name={item.type === "task" ? "tasks" : "clock"} />
      </span>
      <div>
        <strong>
          {item.actor} · {item.detail || item.state}
        </strong>
        <p>
          {item.subject}
          {item.department ? ` · ${item.department}` : ""}
        </p>
        <time>{formatRelative(item.occurred_at)}</time>
      </div>
    </div>
  );
}

export function ReportCard({
  icon,
  title,
  text,
  count,
  action,
}: {
  icon: string;
  title: string;
  text: string;
  count: string;
  action: () => void;
}) {
  return (
    <article className="report-card">
      <div className="report-icon">
        <NavIcon name={icon} />
      </div>
      <span className="mini-label">LIVE EXPORT</span>
      <h2>{title}</h2>
      <p>{text}</p>
      <div>
        <strong>{count}</strong>
        <button className="secondary-btn" onClick={action}>
          Download CSV ↓
        </button>
      </div>
    </article>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: string;
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <span>
        <NavIcon name={icon} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function DepartmentCards({
  summaries,
  detailed = false,
}: {
  summaries: DepartmentSummary[];
  detailed?: boolean;
}) {
  return (
    <div className={`department-grid ${detailed ? "detailed" : ""}`}>
      {summaries.map((item) => (
        <article className={`department-card ${departmentTone[item.department]}`} key={item.department}>
          <div className="department-top">
            <div className="department-icon">
              <NavIcon name={item.department.toLowerCase()} />
            </div>
            <div>
              <span>{item.department.toUpperCase()}</span>
              <h3>{item.lead}</h3>
              <p>Department lead</p>
            </div>
          </div>
          <div className="department-metrics">
            <div>
              <strong>{item.teamSize}</strong>
              <span>People</span>
            </div>
            <div>
              <strong>{item.present}</strong>
              <span>Present</span>
            </div>
            <div>
              <strong>{item.activeTasks}</strong>
              <span>Active tasks</span>
            </div>
          </div>
          <div className="department-progress">
            <div>
              <span>Overall task progress</span>
              <strong>{item.averageProgress}%</strong>
            </div>
            <Progress value={item.averageProgress} simple />
          </div>
        </article>
      ))}
    </div>
  );
}

export function TaskTable({
  tasks,
  onTask,
  detailed = false,
}: {
  tasks: Task[];
  onTask: (task: Task) => void;
  detailed?: boolean;
}) {
  return (
    <div className="table-wrap">
      <table className="data-table task-table">
        <thead>
          <tr>
            <th>Task</th>
            <th>Department</th>
            <th>Owner</th>
            <th>Deadline</th>
            <th>Status</th>
            <th>Progress</th>
            {detailed && <th />}
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className={isOverdue(task) ? "overdue-row" : ""} onClick={() => onTask(task)}>
              <td>
                <strong className="task-title">{task.title}</strong>
                <span className="task-meta">
                  Assigned by {task.assignedByName}
                  {task.latestUpdate ? ` · ${task.latestUpdate}` : ""}
                </span>
              </td>
              <td>
                <DepartmentChip department={task.department} />
              </td>
              <td>
                <div className="person">
                  <span className="mini-avatar">{task.assigneeInitials}</span>
                  <strong>{task.assigneeName}</strong>
                </div>
              </td>
              <td>
                <strong className={isOverdue(task) ? "danger-text" : ""}>{formatDate(task.dueAt)}</strong>
                <span className="task-meta">{relativeDue(task)}</span>
              </td>
              <td>
                <StatusChip status={task.status} />
              </td>
              <td>
                <Progress value={task.progress} />
              </td>
              {detailed && (
                <td>
                  <button className="row-action" aria-label={`Update ${task.title}`}>
                    →
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// SVG Vector Icons for all 15 Finance & ERP Features
export function NavIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    overview: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
      </>
    ),
    records: (
      <>
        <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
        <line x1="8" y1="6" x2="16" y2="6" />
        <line x1="8" y1="10" x2="14" y2="10" />
      </>
    ),
    transaction: (
      <>
        <polyline points="17 1 21 5 17 9" />
        <path d="M3 11V9a4 4 0 014-4h14" />
        <polyline points="7 23 3 19 7 15" />
        <path d="M21 13v2a4 4 0 01-4 4H3" />
      </>
    ),
    revenue: (
      <>
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
      </>
    ),
    invoice: (
      <>
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </>
    ),
    receivable: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
        <circle cx="7" cy="15" r="1" />
      </>
    ),
    payment: (
      <>
        <line x1="22" y1="2" x2="11" y2="13" />
        <polygon points="22 2 15 22 11 13 2 9 22 2" />
      </>
    ),
    expense: (
      <>
        <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </>
    ),
    partner: (
      <>
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87" />
        <path d="M16 3.13a4 4 0 010 7.75" />
      </>
    ),
    payable: (
      <>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </>
    ),
    profitLoss: (
      <>
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </>
    ),
    reports: (
      <>
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </>
    ),
    tasks: (
      <>
        <path d="M9 11l2 2 4-5" />
        <path d="M5 4h14v16H5z" />
      </>
    ),
    attendance: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    profile: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-5 3-8 8-8s8 3 8 8" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3l8 4v5c0 5-3 8-8 10-5-2-8-5-8-10V7l8-4z" />
        <path d="M9 12l2 2 4-5" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
    company: (
      <>
        <path d="M3 21V8l9-5 9 5v13" />
        <path d="M8 21v-7h8v7" />
      </>
    ),
    progress: (
      <>
        <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />
      </>
    ),
    people: (
      <>
        <circle cx="9" cy="8" r="3" />
        <circle cx="17" cy="9" r="2" />
        <path d="M3 20c0-4 2-7 6-7s6 3 6 7M15 14c3 0 5 2 5 5" />
      </>
    ),
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name] ?? paths.overview}</svg>;
}

// Formatters and helper utilities
export function scopeLabel(data: ERPData) {
  return "Finance & Treasury Department";
}
export function scopeText(data: ERPData) {
  return "Capital · Revenue · P&L · Compliance";
}
export function useNow() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}
export function isOverdue(task: Task) {
  return new Date(task.dueAt).getTime() < Date.now();
}
export function relativeDue(task: Task) {
  const diff = new Date(task.dueAt).getTime() - Date.now();
  const days = Math.round(diff / 86400000);
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Due today";
  return `Due in ${days}d`;
}
export function formatDate(value: string, full = false) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: full ? "short" : undefined,
    day: "2-digit",
    month: "short",
    year: full ? "numeric" : undefined,
    hour: full ? "2-digit" : undefined,
    minute: full ? "2-digit" : undefined,
  });
}
export function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  });
}
export function duration(start: string, end: string | null, now = new Date()) {
  const ms = Math.max(0, (end ? new Date(end) : now).getTime() - new Date(start).getTime());
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}
export function formatAttendanceTime(record: Attendance) {
  return record.clockOut
    ? `${formatTime(record.clockIn)} – ${formatTime(record.clockOut)}`
    : `Since ${formatTime(record.clockIn)}`;
}
export function formatRelative(value: string) {
  const diff = Date.now() - new Date(value.endsWith("Z") ? value : `${value}Z`).getTime();
  const minutes = Math.max(0, Math.floor(diff / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
export function downloadCsv(
  filename: string,
  headers: Array<string | number>,
  rows: Array<Array<string | number>>
) {
  const url = URL.createObjectURL(new Blob([toCsv(headers, rows)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
