import type { Attendance, Department, Task, User } from "../../erp-app";
import { isTaskDueWithinHours, isTaskOverdue } from "./date-utils";
import type { TaskStatus } from "./types";

export function taskStatusCounts(tasks: Task[]): Record<TaskStatus, number> {
  const counts = { "To do": 0, "In progress": 0, Review: 0, Blocked: 0, Completed: 0 } as Record<TaskStatus, number>;
  for (const task of tasks) counts[task.status] += 1;
  return counts;
}

export function overdueTasks(tasks: Task[]) {
  return tasks.filter((task) => isTaskOverdue(task));
}

export function dueWithinHours(tasks: Task[], hours: number) {
  return tasks.filter((task) => isTaskDueWithinHours(task, hours));
}

export function averageProgress(tasks: Task[]) {
  if (!tasks.length) return 0;
  return Math.round(tasks.reduce((sum, task) => sum + task.progress, 0) / tasks.length);
}

const PRIORITY_WEIGHT: Record<Task["priority"], number> = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
const STATUS_WEIGHT: Record<Task["status"], number> = { Blocked: 0, Review: 1, "In progress": 2, "To do": 3, Completed: 4 };

/**
 * Ranks open work by operational urgency: overdue first, then priority, then how
 * stuck/behind the item is (Blocked/Review), then how soon it's due.
 */
export function priorityQueue(tasks: Task[], limit = 8) {
  return tasks
    .filter((task) => task.status !== "Completed")
    .slice()
    .sort((a, b) => {
      const overdueA = isTaskOverdue(a) ? 0 : 1;
      const overdueB = isTaskOverdue(b) ? 0 : 1;
      if (overdueA !== overdueB) return overdueA - overdueB;
      const priorityDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (priorityDiff !== 0) return priorityDiff;
      const statusDiff = STATUS_WEIGHT[a.status] - STATUS_WEIGHT[b.status];
      if (statusDiff !== 0) return statusDiff;
      return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
    })
    .slice(0, limit);
}

export type AttendanceSnapshot = {
  headcount: number;
  present: number;
  working: number;
  completed: number;
  notClockedIn: number;
};

/** headcount must come from the actual scoped roster, never assumed. */
export function attendanceSnapshot(attendance: Attendance[], headcount: number): AttendanceSnapshot {
  const present = attendance.length;
  const working = attendance.filter((row) => !row.clockOut).length;
  const completed = attendance.filter((row) => row.clockOut).length;
  return { headcount, present, working, completed, notClockedIn: Math.max(0, headcount - present) };
}

/**
 * Reusable department-scoping selector (section 5 / 13): a person is "in scope" only
 * if they actually belong (per gm_user_departments, via `person.departments`) to one
 * of the given departments. Used for Lead team-size math and anywhere else a roster
 * needs to be scoped to a department set — keeps that filter defined exactly once,
 * and works correctly for people who belong to more than one department.
 */
export function teamForDepartments<T extends Pick<User, "departments">>(directory: T[], departments: Department[]): T[] {
  if (!departments.length) return [];
  return directory.filter((person) => person.departments.some((department) => departments.includes(department)));
}
