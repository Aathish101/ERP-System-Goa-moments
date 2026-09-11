"use client";

import { EmptyState, PanelHead, TaskTable, formatAttendanceTime, type ERPData } from "../../../erp-app";
import DashboardHeader from "../components/DashboardHeader";
import KPIGrid, { type KpiCard } from "../components/KPIGrid";
import DepartmentPerformance from "../components/DepartmentPerformance";
import type { TaskFilters } from "../types";
import { averageProgress, dueWithinHours, overdueTasks } from "../utils";

export default function EmployeeDashboard({
  data,
  goTo,
}: {
  data: ERPData;
  goTo: (page: string, filters?: Partial<TaskFilters>) => void;
}) {
  const open = data.tasks.filter((task) => task.status !== "Completed");
  const completed = data.tasks.filter((task) => task.status === "Completed");
  const progress = averageProgress(data.tasks);
  const overdue = overdueTasks(data.tasks);
  const dueSoon = dueWithinHours(open, 48);
  const attendanceStatus = data.ownAttendance ? (data.ownAttendance.clockOut ? "Day completed" : "Clocked in") : "Not clocked in";

  const cards: KpiCard[] = [
    { label: "My open tasks", value: String(open.length), note: overdue.length ? `${overdue.length} overdue` : "No assignments yet", icon: "tasks" },
    { label: "My completed tasks", value: String(completed.length), note: data.tasks.length ? `${progress}% average progress` : "Starts from actual updates", icon: "progress" },
    { label: "Attendance today", value: attendanceStatus, note: data.ownAttendance ? formatAttendanceTime(data.ownAttendance) : "Clock in when work begins", icon: "clock", compact: true },
    { label: "Due within 48h", value: String(dueSoon.length), note: "Overdue and today’s deadlines excluded", icon: "progress" },
  ];

  const upcoming = [...overdue, ...dueSoon.filter((task) => !overdue.includes(task))];

  return (
    <>
      <DashboardHeader data={data} title="My work centre" text={`Welcome, ${data.user.name}. This view contains only your live records.`} />
      <KPIGrid cards={cards} />
      <div className="dashboard-grid">
        <section className="panel task-panel">
          <PanelHead title="My upcoming work" text="Overdue and due-soon tasks, sorted by urgency">
            <button className="text-btn" onClick={() => goTo("Tasks")}>
              View all →
            </button>
          </PanelHead>
          {upcoming.length ? (
            <TaskTable tasks={upcoming} onTask={(task) => goTo("Tasks", { status: task.status })} />
          ) : (
            <EmptyState icon="tasks" title="Nothing due soon" text="Tasks that are overdue or due within 48 hours will appear here." />
          )}
        </section>
        <section className="panel">
          <PanelHead title="My attendance" text={`${data.today} · today's record`} />
          {data.ownAttendance ? (
            <div className="attendance-kpis">
              <div className="kpi">
                <span>Clock in</span>
                <strong>{new Date(data.ownAttendance.clockIn).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" })}</strong>
              </div>
              <div className="kpi">
                <span>Clock out</span>
                <strong>{data.ownAttendance.clockOut ? new Date(data.ownAttendance.clockOut).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }) : "—"}</strong>
              </div>
            </div>
          ) : (
            <EmptyState icon="clock" title="Not clocked in yet" text="Head to Attendance to record your clock-in when work begins." />
          )}
        </section>
      </div>
      <DepartmentPerformance summaries={data.departmentSummaries} title="Company pulse" text="General progress across every department" />
    </>
  );
}
