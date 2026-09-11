"use client";

import { useState } from "react";
import type {
  FinanceReport,
  ProfitLossStatement,
  FinancialRecord,
  PartnerPayout,
  ReceivableItem,
  PayableItem,
  TransactionItem,
} from "../types";
import { downloadCsv, ReportCard } from "../../../erp-app";

export interface FinancialReportsViewProps {
  reports: FinanceReport[];
  profitLoss: ProfitLossStatement;
  records: FinancialRecord[];
  partnerPayouts: PartnerPayout[];
  receivables: ReceivableItem[];
  payables: PayableItem[];
  transactions: TransactionItem[];
  notify: (msg: string) => void;
}

export default function FinancialReportsView({
  reports,
  profitLoss,
  records,
  partnerPayouts,
  receivables,
  payables,
  transactions,
  notify,
}: FinancialReportsViewProps) {
  const [selectedFiscalYear, setSelectedFiscalYear] = useState("FY 2025-26");

  const handleExport = (reportType: FinanceReport["type"]) => {
    switch (reportType) {
      case "pl":
        downloadCsv(
          "goa-moments-profit-and-loss.csv",
          ["Month", "Revenue (INR)", "COGS (INR)", "Gross Profit (INR)", "Gross Margin %", "OPEX (INR)", "EBITDA (INR)", "Net Profit (INR)", "Net Margin %"],
          profitLoss.monthlyTrends.map((m) => [
            m.month,
            m.revenue,
            m.cogs,
            m.grossProfit,
            `${m.grossMargin}%`,
            m.opex,
            m.ebitda,
            m.netProfit,
            `${m.netMargin}%`,
          ])
        );
        notify("Profit & Loss Statement downloaded as CSV");
        break;

      case "balance_sheet":
        downloadCsv(
          "goa-moments-balance-sheet-records.csv",
          ["Account Code", "Account Name", "Category", "Subcategory", "Debit (INR)", "Credit (INR)", "Balance (INR)", "Fiscal Period", "Status"],
          records.map((r) => [
            r.accountCode,
            r.accountName,
            r.category,
            r.subCategory,
            r.debit,
            r.credit,
            r.balance,
            r.fiscalPeriod,
            r.status,
          ])
        );
        notify("Balance Sheet & Chart of Accounts downloaded as CSV");
        break;

      case "partner_payouts":
        downloadCsv(
          "goa-moments-partner-payouts-schedule.csv",
          ["Partner ID", "Partner Name", "Category", "Gross Bookings", "Commission Rate", "Net Payable", "Status", "Scheduled Date"],
          partnerPayouts.map((p) => [
            p.partnerId,
            p.partnerName,
            p.category,
            p.grossBookings,
            `${p.commissionRate}%`,
            p.netPayable,
            p.payoutStatus,
            p.scheduledDate,
          ])
        );
        notify("Partner Payouts & Commission Schedule downloaded as CSV");
        break;

      case "ar_aging":
        downloadCsv(
          "goa-moments-ar-aging-report.csv",
          ["Client Name", "Type", "Invoice Ref", "Amount Due (INR)", "Due Date", "Aging Bracket", "Days Overdue", "Contact Person"],
          receivables.map((r) => [
            r.clientName,
            r.clientType,
            r.invoiceRef,
            r.amountDue,
            r.dueDate,
            r.agingBucket,
            r.daysOverdue,
            r.contactPerson,
          ])
        );
        notify("Accounts Receivable Aging Report downloaded as CSV");
        break;

      case "ap_aging":
        downloadCsv(
          "goa-moments-ap-aging-report.csv",
          ["Vendor Name", "Category", "Bill Number", "Amount Due (INR)", "Due Date", "Aging Bracket", "Terms", "Status"],
          payables.map((p) => [
            p.vendorName,
            p.vendorCategory,
            p.billNumber,
            p.amountDue,
            p.dueDate,
            p.agingBucket,
            p.terms,
            p.status,
          ])
        );
        notify("Accounts Payable Schedule downloaded as CSV");
        break;

      case "gst_tax":
        downloadCsv(
          "goa-moments-gst-tax-statement.csv",
          ["Tax Component", "Gross Taxable Value (INR)", "Tax Rate %", "Output Liability (INR)", "Input Tax Credit Eligible (INR)", "Net Payable (INR)"],
          [
            ["CGST (Central Goods & Services Tax)", 6845000, "9%", 616050, 237150, 378900],
            ["SGST (Goa State Goods & Services Tax)", 6845000, "9%", 616050, 237150, 378900],
            ["IGST (Integrated Interstate Tax)", 1450000, "18%", 261000, 48000, 213000],
            ["TDS u/s 194H / 194C Deducted", 6150000, "1% - 2%", 84500, 0, 84500],
          ]
        );
        notify("GST & Statutory Taxation Statement downloaded as CSV");
        break;

      case "master_ledger":
        downloadCsv(
          "goa-moments-master-transactions.csv",
          ["Timestamp", "Reference / UTR", "Counterparty", "Type", "Category", "Account", "Amount (INR)", "Status"],
          transactions.map((t) => [
            t.timestamp,
            t.refNumber,
            t.counterparty,
            t.type,
            t.category,
            t.account,
            t.amount,
            t.status,
          ])
        );
        notify("Master Transaction Ledger downloaded as CSV");
        break;
    }
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">AUDITED REPORTING & EXPORTS</span>
          <h1>Financial Reports & Regulatory Statements</h1>
          <p>
            Generate and export verified financial reports, statutory tax filings (GSTR-1/3B), trial balances, and management accounts.
          </p>
        </div>
        <div className="page-actions">
          <select
            value={selectedFiscalYear}
            onChange={(e) => setSelectedFiscalYear(e.target.value)}
            className="filters select"
            style={{ width: "auto", padding: "8px 14px" }}
          >
            <option value="FY 2025-26">FY 2025-26 (Current)</option>
            <option value="FY 2024-25">FY 2024-25 (Audited)</option>
          </select>
        </div>
      </div>

      <div className="reports-grid">
        {reports.map((report) => (
          <ReportCard
            key={report.id}
            icon={
              report.type === "pl"
                ? "progress"
                : report.type === "balance_sheet"
                ? "company"
                : report.type === "partner_payouts"
                ? "people"
                : report.type === "gst_tax"
                ? "shield"
                : "reports"
            }
            title={report.title}
            text={report.description}
            count={report.recordsCount}
            action={() => handleExport(report.type)}
          />
        ))}
      </div>
    </div>
  );
}
