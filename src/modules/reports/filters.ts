import type { Attendance, DepartmentSummary, Task } from "../../erp-app";
import type { AttendanceReportFilters, DepartmentReportFilters, TaskReportFilters } from "./types";

export function filterTaskReport(tasks: Task[], filters: TaskReportFilters): Task[] {
  return tasks.filter(
    (task) =>
      (filters.department === "All" || task.department === filters.department) &&
      (filters.status === "All" || task.status === filters.status) &&
      (filters.priority === "All" || task.priority === filters.priority) &&
      (filters.assigneeId === "All" || task.assigneeId === filters.assigneeId),
  );
}

export function filterAttendanceReport(attendance: Attendance[], filters: AttendanceReportFilters): Attendance[] {
  return attendance.filter(
    (row) =>
      (filters.department === "All" || row.department === filters.department) &&
      (filters.employeeId === "All" || row.userId === filters.employeeId),
  );
}

export function filterDepartmentReport(summaries: DepartmentSummary[], filters: DepartmentReportFilters): DepartmentSummary[] {
  return summaries.filter((row) => filters.department === "All" || row.department === filters.department);
}
