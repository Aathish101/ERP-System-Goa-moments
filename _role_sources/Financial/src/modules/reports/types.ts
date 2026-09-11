import type { Department, Task } from "../../erp-app";

export type TaskReportFilters = {
  department: Department | "All";
  status: Task["status"] | "All";
  priority: Task["priority"] | "All";
  assigneeId: string | "All";
};

export type AttendanceReportFilters = {
  department: Department | "All";
  employeeId: string | "All";
};

export type DepartmentReportFilters = {
  department: Department | "All";
};
