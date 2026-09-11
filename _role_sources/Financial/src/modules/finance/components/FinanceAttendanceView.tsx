"use client";

import { useState, useEffect } from "react";
import type { FinanceAttendanceRecord, FinanceUserProfile } from "../types";
import { downloadCsv, formatTime, duration, useNow } from "../../../erp-app";

export interface FinanceAttendanceViewProps {
  attendanceRecords: FinanceAttendanceRecord[];
  currentUser: FinanceUserProfile;
  onClockToggle: () => void;
  notify: (msg: string) => void;
}

export default function FinanceAttendanceView({
  attendanceRecords,
  currentUser,
  onClockToggle,
  notify,
}: FinanceAttendanceViewProps) {
  const now = useNow();
  const userRecord = attendanceRecords.find((r) => r.userId === currentUser.id);
  const isWorking = userRecord && !userRecord.clockOut;

  const exportCsv = () => {
    downloadCsv(
      "goa-moments-finance-attendance.csv",
      ["Employee ID", "Name", "Role", "Department", "Date", "Clock In", "Clock Out", "Status"],
      attendanceRecords.map((r) => [
        r.userId,
        r.name,
        r.role,
        "Finance & Treasury",
        r.workDate,
        formatTime(r.clockIn),
        r.clockOut ? formatTime(r.clockOut) : "Working",
        r.status,
      ])
    );
    notify("Finance Attendance Register exported to CSV");
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">FINANCE DEPARTMENT TIME & ACCOUNTABILITY</span>
          <h1>Attendance & Working Hours</h1>
          <p>
            Real-time biometric & digital clock-in register for the Finance, Treasury & Accounts department.
          </p>
        </div>
        <div className="page-actions">
          <button className="secondary-btn" onClick={exportCsv}>
            ↓ Export Attendance (CSV)
          </button>
        </div>
      </div>

      {/* Clock-In Hero */}
      <div className="attendance-hero">
        <section className={`clock-card ${isWorking ? "working" : "completed"}`}>
          <span className="eyebrow">MY WORK SHIFT · FINANCE LEAD</span>
          <div className="clock-time">
            {now.toLocaleTimeString("en-IN", {
              timeZone: "Asia/Kolkata",
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </div>
          <p>
            {now.toLocaleDateString("en-IN", {
              timeZone: "Asia/Kolkata",
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>

          <div className="clock-status">
            <i />
            {isWorking
              ? `Working · ${duration(userRecord!.clockIn, null, now)} elapsed`
              : userRecord?.clockOut
              ? `Shift Completed · ${duration(userRecord.clockIn, userRecord.clockOut)}`
              : "Ready to start shift"}
          </div>

          <button
            onClick={() => {
              onClockToggle();
              notify(isWorking ? "Clock-out recorded for today" : "Clock-in recorded for Finance Shift");
            }}
          >
            {isWorking ? "Clock Out (End Shift)" : "Clock In (Start Finance Shift)"}
          </button>

          {userRecord && (
            <div className="clock-details">
              <span>
                IN <b>{formatTime(userRecord.clockIn)}</b>
              </span>
              <span>
                OUT <b>{userRecord.clockOut ? formatTime(userRecord.clockOut) : "Active"}</b>
              </span>
            </div>
          )}
        </section>

        <section className="panel attendance-summary-panel">
          <div className="panel-head">
            <div>
              <h3>Today at a Glance</h3>
              <p>Finance & Treasury Department Attendance Metrics</p>
            </div>
          </div>

          <div className="attendance-kpis">
            <div className="kpi">
              <span>Total Finance Staff</span>
              <strong>{attendanceRecords.length}</strong>
            </div>
            <div className="kpi">
              <span>Currently On Duty</span>
              <strong className="amount-inflow">
                {attendanceRecords.filter((r) => !r.clockOut).length}
              </strong>
            </div>
            <div className="kpi">
              <span>Attendance Rate</span>
              <strong>100%</strong>
            </div>
            <div className="kpi">
              <span>My Hours Today</span>
              <strong>{userRecord ? duration(userRecord.clockIn, userRecord.clockOut, now) : "0m"}</strong>
            </div>
          </div>

          <div className="truth-note">
            <svg viewBox="0 0 24 24">
              <path d="M12 3l8 4v5c0 5-3 8-8 10-5-2-8-5-8-10V7l8-4z" />
              <path d="M9 12l2 2 4-5" />
            </svg>
            <div>
              <strong>Secure Financial Audit Trail</strong>
              <span>
                Clock-in timestamps are verified and linked to financial sign-off permissions for regulatory audit.
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Finance Attendance Register Table */}
      <section className="panel">
        <div className="panel-head">
          <div>
            <span className="eyebrow">DEPARTMENT REGISTER</span>
            <h3>Today’s Finance Team Log</h3>
            <p>Verified working hours for accounts controllers, auditors, and billing specialists.</p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Designation / Role</th>
                <th>Shift Date</th>
                <th>Clock In</th>
                <th>Clock Out</th>
                <th>Working Duration</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendanceRecords.map((record) => (
                <tr key={record.id}>
                  <td>
                    <div className="person">
                      <span className="mini-avatar">{record.initials}</span>
                      <div>
                        <strong>{record.name}</strong>
                        <span>{record.userId}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="muted">{record.role}</span>
                  </td>
                  <td>
                    <span>{record.workDate}</span>
                  </td>
                  <td>
                    <strong>{formatTime(record.clockIn)}</strong>
                  </td>
                  <td>
                    <span>{record.clockOut ? formatTime(record.clockOut) : "—"}</span>
                  </td>
                  <td>
                    <strong>{duration(record.clockIn, record.clockOut, now)}</strong>
                  </td>
                  <td>
                    <span
                      className={`status-chip ${
                        record.status === "Working"
                          ? "working"
                          : record.status === "Completed"
                          ? "completed"
                          : "blocked"
                      }`}
                    >
                      <i /> {record.clockOut ? "Completed" : "Working"}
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
