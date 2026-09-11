export type CurrencyAmount = number;

export type AccountType = "Asset" | "Liability" | "Equity" | "Revenue" | "Expense";

export interface FinancialRecord {
  id: string;
  accountCode: string;
  accountName: string;
  category: AccountType;
  subCategory: string;
  debit: number;
  credit: number;
  balance: number;
  fiscalPeriod: string;
  status: "Reconciled" | "Under Review" | "Audited";
  lastReconciledAt: string;
}

export type RevenueStreamCategory =
  | "Luxury Villa Rentals"
  | "Yacht & Catamaran Charters"
  | "Bespoke Beach Experiences"
  | "Corporate & MICE Retreats"
  | "VIP Concierge Services";

export interface RevenueItem {
  id: string;
  bookingRef: string;
  clientName: string;
  category: RevenueStreamCategory;
  date: string;
  grossAmount: number;
  platformFee: number;
  taxAmount: number;
  netRevenue: number;
  paymentMethod: string;
  status: "Collected" | "Partially Paid" | "Pending Collection";
}

export type PaymentChannel = "HDFC RTGS/NEFT" | "ICICI Corporate Wire" | "Razorpay PG" | "Stripe International" | "Corporate Card" | "Escrow Account";

export interface PaymentItem {
  id: string;
  utrRef: string;
  counterparty: string;
  purpose: string;
  direction: "Outbound" | "Inbound";
  channel: PaymentChannel;
  amount: number;
  fee: number;
  date: string;
  status: "Settled" | "Processing" | "In Clearing" | "Flagged";
}

export interface InvoiceLineItem {
  description: string;
  hsnSac: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  clientGstin?: string;
  billingAddress: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceLineItem[];
  subtotal: number;
  taxRate: number; // e.g. 18 for 18% GST
  taxAmount: number;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: "Paid" | "Partial" | "Issued" | "Overdue";
  notes?: string;
}

export type ExpenseCategory =
  | "Property Leases & Maintenance"
  | "Yacht & Boat Operations"
  | "Fuel & Logistics"
  | "Marketing & Influencer Campaigns"
  | "Staff Payroll & Retainers"
  | "Gourmet Hospitality & Catering"
  | "Technology & Software SaaS"
  | "Legal, Audit & Compliance";

export interface ExpenseItem {
  id: string;
  expenseRef: string;
  vendorName: string;
  category: ExpenseCategory;
  date: string;
  amount: number;
  taxDeductible: boolean;
  paymentMethod: string;
  approvedBy: string;
  approvalStatus: "Approved" | "Pending Approval" | "Rejected";
  receiptAttached: boolean;
  receiptName?: string;
  notes: string;
}

export type PartnerCategory = "5-Star Resort & Villas" | "Luxury Yacht Fleet" | "Transport & Chauffeur" | "Adventure & Water Sports" | "Curated Dining & Chefs";

export interface PartnerPayout {
  id: string;
  partnerId: string;
  partnerName: string;
  category: PartnerCategory;
  grossBookings: number;
  commissionRate: number; // in %
  commissionEarned: number;
  tdsRate: number; // e.g. 1% or 2%
  tdsDeducted: number;
  netPayable: number;
  bankAccount: string;
  payoutStatus: "Due for Release" | "Scheduled" | "Released" | "On Hold";
  scheduledDate: string;
  releasedAt: string | null;
  utrRef: string | null;
}

export interface ReceivableItem {
  id: string;
  clientName: string;
  clientType: "Corporate Client" | "Travel Agency Partner" | "Direct VIP Guest";
  invoiceRef: string;
  amountDue: number;
  issueDate: string;
  dueDate: string;
  agingBucket: "Current (0-30 Days)" | "31-60 Days" | "61-90 Days" | "90+ Days (Overdue)";
  daysOverdue: number;
  reminderStatus: "Initial Sent" | "Urgent Follow-up" | "Escalated to Legal" | "Promise to Pay";
  contactPerson: string;
  contactPhone: string;
}

export interface PayableItem {
  id: string;
  vendorName: string;
  vendorCategory: string;
  billNumber: string;
  amountDue: number;
  billDate: string;
  dueDate: string;
  agingBucket: "0-15 Days" | "16-30 Days" | "31-45 Days" | "Overdue";
  terms: "Net 15" | "Net 30" | "Immediate" | "2% 10 Net 30";
  earlyDiscountAvailable: boolean;
  earlyDiscountAmount: number;
  status: "Scheduled" | "Approval Required" | "Ready to Disburse" | "On Hold";
  beneficiaryBank: string;
}

export interface MonthlyPLData {
  month: string;
  revenue: number;
  cogs: number;
  grossProfit: number;
  grossMargin: number;
  opex: number;
  ebitda: number;
  ebitdaMargin: number;
  netProfit: number;
  netMargin: number;
}

export interface ProfitLossStatement {
  fiscalYear: string;
  period: string;
  grossRevenue: number;
  cogs: {
    partnerResortCosts: number;
    charterYachtFuelCharter: number;
    guestHospitalityCatering: number;
    transportationLogistics: number;
    total: number;
  };
  grossProfit: number;
  grossMarginPct: number;
  opex: {
    salariesAndWages: number;
    marketingAndAdvertising: number;
    technologyAndCloud: number;
    officeRentAndUtilities: number;
    legalAndAccountingFees: number;
    depreciation: number;
    total: number;
  };
  ebitda: number;
  ebitdaMarginPct: number;
  interestExpense: number;
  corporateTax: number;
  netProfit: number;
  netMarginPct: number;
  monthlyTrends: MonthlyPLData[];
}

export interface TransactionItem {
  id: string;
  timestamp: string;
  refNumber: string;
  counterparty: string;
  type: "Inflow" | "Outflow";
  category: string;
  account: string;
  amount: number;
  fee: number;
  runningBalance: number;
  status: "Completed" | "Pending" | "Reconciled";
  receiptUrl?: string;
}

export interface FinanceReport {
  id: string;
  title: string;
  kicker: string;
  description: string;
  recordsCount: string;
  frequency: string;
  lastGenerated: string;
  type: "pl" | "balance_sheet" | "partner_payouts" | "ar_aging" | "ap_aging" | "gst_tax" | "master_ledger";
}

export interface FinanceAttendanceRecord {
  id: number;
  userId: string;
  name: string;
  initials: string;
  role: string;
  workDate: string;
  clockIn: string;
  clockOut: string | null;
  workingHours: string;
  status: "Working" | "Completed" | "Leave";
}

export interface FinanceTaskItem {
  id: number;
  title: string;
  description: string;
  category: "Taxation" | "Reconciliation" | "Audit" | "Disbursements" | "Reporting";
  assigneeName: string;
  assigneeInitials: string;
  dueAt: string;
  priority: "Low" | "Medium" | "High" | "Urgent";
  status: "To do" | "In progress" | "Review" | "Blocked" | "Completed";
  progress: number;
  latestUpdate: string;
}

export interface FinanceUserProfile {
  id: string;
  username: string;
  name: string;
  role: "CFO" | "FINANCE_DIRECTOR" | "SENIOR_CONTROLLER";
  title: string;
  department: string;
  initials: string;
  signOffLimit: number;
  bankSignatory: boolean;
  email: string;
  phone: string;
  twoFactorEnabled: boolean;
  profileImageUrl: string | null;
}
