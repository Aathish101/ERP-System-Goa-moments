"use client";

import { useState, type ReactNode } from "react";
import {
  PageHead,
  ReportCard,
  downloadCsv,
  duration,
  formatTime,
  type Department,
  type ERPData,
} from "../../erp-app";
import { filterAttendanceReport, filterDepartmentReport, filterTaskReport } from "./filters";
import type { AttendanceReportFilters, DepartmentReportFilters, TaskReportFilters } from "./types";

const ALL_DEPARTMENTS: Department[] = ["Development", "BPO", "Documentation", "Marketing"];
const STATUSES = ["To do", "In progress", "Review", "Blocked", "Completed"] as const;
const PRIORITIES = ["Low", "Medium", "High", "Urgent"] as const;

/**
 * Visible label + select, so each filter clearly says what it controls (not just an
 * aria-label). Uses implicit label association (label wraps the control) — the same
 * pattern already used by .field-grid label elsewhere in this app — so no id wiring
 * is needed.
 */
function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="report-filter-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export default function Reports({ data, notify }: { data: ERPData; notify: (message: string) => void }) {
  // A Lead only ever gets department-scoped tasks/attendance back from the API, so
  // the filter dropdown should only offer departments that could actually match
  // something — offering all four here would be a confusing dead end, not a
  // security hole (the backend already withholds the other departments' rows).
  const permittedDepartments = data.permissions.leadership ? ALL_DEPARTMENTS : data.user.departments;

  const [taskFilters, setTaskFilters] = useState<TaskReportFilters>({ department: "All", status: "All", priority: "All", assigneeId: "All" });
  const [attendanceFilters, setAttendanceFilters] = useState<AttendanceReportFilters>({ department: "All", employeeId: "All" });
  const [departmentFilters, setDepartmentFilters] = useState<DepartmentReportFilters>({ department: "All" });

  const filteredTasks = filterTaskReport(data.tasks, taskFilters);
  const filteredAttendance = filterAttendanceReport(data.attendance, attendanceFilters);
  const filteredDepartments = filterDepartmentReport(data.departmentSummaries, departmentFilters);

  const taskExport = () => {
    downloadCsv(
      "goa-moments-task-report.csv",
      ["Task", "Department", "Owner", "Assigned by", "Deadline", "Priority", "Status", "Progress", "Latest update", "Created", "Updated"],
      filteredTasks.map((task) => [task.title, task.department, task.assigneeName, task.assignedByName, task.dueAt, task.priority, task.status, `${task.progress}%`, task.latestUpdate, task.createdAt, task.updatedAt]),
    );
    notify(filteredTasks.length ? "Task report downloaded" : "Task report downloaded (headers only — no rows matched your filters)");
  };
  const attendanceExport = () => {
    downloadCsv(
      "goa-moments-attendance-report.csv",
      ["Employee", "Role", "Department", "Date", "Clock in", "Clock out", "Working time"],
      filteredAttendance.map((row) => [row.name, row.title, row.department ?? "Leadership", row.workDate, formatTime(row.clockIn), row.clockOut ? formatTime(row.clockOut) : "Working", duration(row.clockIn, row.clockOut)]),
    );
    notify(filteredAttendance.length ? "Attendance report downloaded" : "Attendance report downloaded (headers only — no rows matched your filters)");
  };
  const departmentExport = () => {
    downloadCsv(
      "goa-moments-department-report.csv",
      ["Department", "Lead", "People", "Present", "Working", "Active tasks", "Completed tasks", "Blocked", "Review", "Overdue", "Average progress"],
      filteredDepartments.map((row) => [row.department, row.lead, row.teamSize, row.present, row.working, row.activeTasks, row.completedTasks, row.blockedTasks, row.reviewTasks, row.overdueTasks, `${row.averageProgress}%`]),
    );
    notify(filteredDepartments.length ? "Department report downloaded" : "Department report downloaded (headers only — no rows matched your filters)");
  };

  // `data.directory` is already least-privilege scoped by the API (own department(s)
  // + leadership for a Lead, self-only for an Employee) — reusing it here can't leak
  // anyone the user wasn't already permitted to see.
  const assignableOptions = data.directory;

  const title = data.permissions.leadership ? "Management reports" : "Department reports";
  const kicker = data.permissions.leadership ? "DM / GM REPORTING" : `${data.user.primaryDepartment} LEAD REPORTING`;
  const text = data.permissions.leadership
    ? "Filter and download current operational records. Exports contain live ERP data only."
    : "Filter and download records for your department. Exports contain only your permitted data.";

  return (
    <>
      <PageHead kicker={kicker} title={title} text={text} />
      <div className="reports-grid">
        <div className="report-card-wrap">
          <ReportCard icon="tasks" title="Task register" text="All assignments, owners, deadlines, status, progress, and latest employee updates." count={`${filteredTasks.length} of ${data.tasks.length} records`} action={taskExport} />
          <h4 className="report-filters-heading">Filters</h4>
          <div className="report-filters">
            <FilterField label="Department">
              <select value={taskFilters.department} onChange={(event) => setTaskFilters({ ...taskFilters, department: event.target.value as Department | "All" })}>
                <option value="All">All departments</option>
                {permittedDepartments.map((department) => <option key={department} value={department}>{department}</option>)}
              </select>
            </FilterField>
            <FilterField label="Status">
              <select value={taskFilters.status} onChange={(event) => setTaskFilters({ ...taskFilters, status: event.target.value as TaskReportFilters["status"] })}>
                <option value="All">All statuses</option>
                {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </FilterField>
            <FilterField label="Priority">
              <select value={taskFilters.priority} onChange={(event) => setTaskFilters({ ...taskFilters, priority: event.target.value as TaskReportFilters["priority"] })}>
                <option value="All">All priorities</option>
                {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
              </select>
            </FilterField>
            <FilterField label="Employee">
              <select value={taskFilters.assigneeId} onChange={(event) => setTaskFilters({ ...taskFilters, assigneeId: event.target.value })}>
                <option value="All">All employees</option>
                {assignableOptions.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
              </select>
            </FilterField>
          </div>
          {filteredTasks.length === 0 && <p className="report-empty-note">No records found for the selected filters.</p>}
        </div>

        <div className="report-card-wrap">
          <ReportCard icon="clock" title="Attendance register" text="Today’s real clock-in, clock-out, and calculated working-time records." count={`${filteredAttendance.length} of ${data.attendance.length} records`} action={attendanceExport} />
          <h4 className="report-filters-heading">Filters</h4>
          <div className="report-filters">
            <FilterField label="Department">
              <select value={attendanceFilters.department} onChange={(event) => setAttendanceFilters({ ...attendanceFilters, department: event.target.value as Department | "All" })}>
                <option value="All">All departments</option>
                {permittedDepartments.map((department) => <option key={department} value={department}>{department}</option>)}
              </select>
            </FilterField>
            <FilterField label="Employee">
              <select value={attendanceFilters.employeeId} onChange={(event) => setAttendanceFilters({ ...attendanceFilters, employeeId: event.target.value })}>
                <option value="All">All employees</option>
                {assignableOptions.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
              </select>
            </FilterField>
          </div>
          {filteredAttendance.length === 0 && <p className="report-empty-note">No records found for the selected filters.</p>}
        </div>

        <div className="report-card-wrap">
          <ReportCard icon="company" title="Department performance" text="Team size, attendance, task volume, and average progress." count={`${filteredDepartments.length} of ${data.departmentSummaries.length} departments`} action={departmentExport} />
          <h4 className="report-filters-heading">Filters</h4>
          <div className="report-filters">
            {/* Department summaries are general company-pulse aggregates already sent to
                every role (never task/attendance line items), so unlike the two filters
                above this one is not restricted to the viewer's own department. */}
            <FilterField label="Department">
              <select value={departmentFilters.department} onChange={(event) => setDepartmentFilters({ department: event.target.value as Department | "All" })}>
                <option value="All">All departments</option>
                {ALL_DEPARTMENTS.map((department) => <option key={department} value={department}>{department}</option>)}
              </select>
            </FilterField>
          </div>
          {filteredDepartments.length === 0 && <p className="report-empty-note">No records found for the selected filters.</p>}
        </div>
      </div>
    </>
  );
}
