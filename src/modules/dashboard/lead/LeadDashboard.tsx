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
import { attendanceSnapshot, averageProgress, overdueTasks, taskStatusCounts, teamForDepartments } from "../utils";

export default function LeadDashboard({
  data,
  openTask,
  goTo,
}: {
  data: ERPData;
  openTask: () => void;
  goTo: (page: string, filters?: Partial<TaskFilters>) => void;
}) {
  const teamMembers = teamForDepartments(data.directory, data.user.departments);
  const headcount = teamMembers.length;
  const attendance = attendanceSnapshot(data.attendance, headcount);
  const statusCounts = taskStatusCounts(data.tasks);
  const openTasks = data.tasks.filter((task) => task.status !== "Completed");
  const overdue = overdueTasks(data.tasks);
  const progress = averageProgress(data.tasks);
  const ownSummaries = data.departmentSummaries.filter((summary) => data.user.departments.includes(summary.department));

  const cards: KpiCard[] = [
    { label: "Team size", value: String(headcount), note: data.user.departments.join(", ") || "Department", icon: "people" },
    { label: "Active tasks", value: String(openTasks.length), note: overdue.length ? `${overdue.length} overdue` : "None overdue", icon: "tasks" },
    { label: "Team progress", value: `${progress}%`, note: `${statusCounts.Completed} completed`, icon: "progress" },
    { label: "Attendance today", value: `${attendance.present} / ${attendance.headcount}`, note: `${attendance.working} currently working`, icon: "clock", compact: true },
  ];

  return (
    <>
      <DashboardHeader data={data} title={`${data.user.primaryDepartment} command centre`} text={`Welcome, ${data.user.name}. Your department's live work and attendance.`} openTask={openTask} />
      <KPIGrid cards={cards} />
      <div className="dashboard-grid">
        <PriorityTasks tasks={data.tasks} goTo={goTo} title="Team priority work" text="Your department's open work sorted by urgency" />
        <RecentActivity activity={data.activity} />
      </div>
      <div className="dashboard-grid dashboard-grid-reverse">
        <TaskStatusOverview tasks={data.tasks} goTo={goTo} />
        <AttendanceOverview snapshot={attendance} scopeLabel="Your department" />
      </div>
      {ownSummaries.length > 0 && <DepartmentPerformance summaries={ownSummaries} title="Your department" text="Detailed performance for the department(s) you lead" />}
      <DepartmentPerformance summaries={data.departmentSummaries} title="Company pulse" text="General progress across every department" />
    </>
  );
}
