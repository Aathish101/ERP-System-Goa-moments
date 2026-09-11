"use client";

import type { ERPData } from "../../../erp-app";
import DashboardHeader from "../components/DashboardHeader";
import KPIGrid, { type KpiCard } from "../components/KPIGrid";
import TaskStatusOverview from "../components/TaskStatusOverview";
import DepartmentPerformance from "../components/DepartmentPerformance";
import AttendanceOverview from "../components/AttendanceOverview";
import PriorityTasks from "../components/PriorityTasks";
import RecentActivity from "../components/RecentActivity";
import type { TaskFilters } from "../types";
import { attendanceSnapshot, averageProgress, overdueTasks, taskStatusCounts } from "../utils";

export default function ManagementDashboard({
  data,
  openTask,
  goTo,
}: {
  data: ERPData;
  openTask: () => void;
  goTo: (page: string, filters?: Partial<TaskFilters>) => void;
}) {
  const headcount = data.directory.length;
  const attendance = attendanceSnapshot(data.attendance, headcount);
  const statusCounts = taskStatusCounts(data.tasks);
  const openTasks = data.tasks.filter((task) => task.status !== "Completed");
  const overdue = overdueTasks(data.tasks);
  const progress = averageProgress(data.tasks);

  const cards: KpiCard[] = [
    { label: "Active employees", value: String(headcount), note: `Across ${data.departmentSummaries.length} departments`, icon: "people" },
    { label: "Open tasks", value: String(openTasks.length), note: overdue.length ? `${overdue.length} overdue` : "None overdue", icon: "tasks" },
    { label: "Overall progress", value: `${progress}%`, note: `${statusCounts.Completed} completed`, icon: "progress" },
    { label: "Attendance today", value: `${attendance.present} / ${attendance.headcount}`, note: `${attendance.working} currently working`, icon: "clock", compact: true },
  ];

  return (
    <>
      <DashboardHeader data={data} title="Company command centre" text={`Welcome, ${data.user.name}. Live operational view across every department.`} openTask={openTask} />
      <KPIGrid cards={cards} />
      <div className="dashboard-grid">
        <PriorityTasks tasks={data.tasks} goTo={goTo} />
        <RecentActivity activity={data.activity} />
      </div>
      <div className="dashboard-grid dashboard-grid-reverse">
        <TaskStatusOverview tasks={data.tasks} goTo={goTo} />
        <AttendanceOverview snapshot={attendance} scopeLabel="Company-wide" />
      </div>
      <DepartmentPerformance summaries={data.departmentSummaries} />
    </>
  );
}
