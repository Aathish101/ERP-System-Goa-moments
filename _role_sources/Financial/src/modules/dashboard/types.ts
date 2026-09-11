export type TaskFilters = { status: string; department: string };

export type TaskStatus = "To do" | "In progress" | "Review" | "Blocked" | "Completed";

export const TASK_STATUSES: TaskStatus[] = ["To do", "In progress", "Review", "Blocked", "Completed"];
