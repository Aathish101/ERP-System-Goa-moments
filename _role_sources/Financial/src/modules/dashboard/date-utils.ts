/**
 * Goa Moments ERP operates in an India business context. Task deadlines are entered
 * through a plain `datetime-local` input, so they are stored as naive wall-clock
 * strings like "2026-08-25T18:00" with NO timezone marker. If we hand that straight
 * to `new Date(...)`, JavaScript interprets it in whatever timezone the *browser or
 * server process* happens to run in - which silently gives wrong overdue/due-soon
 * results for anyone (or any server) not sitting in IST.
 *
 * Server-generated timestamps (SQLite `CURRENT_TIMESTAMP`) are a different shape
 * again: "2026-08-25 12:30:00", space-separated and already in UTC.
 *
 * These two parsers make both cases explicit instead of relying on ambient
 * timezone luck.
 */

const NAIVE_LOCAL_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;
const SQLITE_UTC_TIMESTAMP = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;

/** Parses a task deadline, treating naive values as IST (Asia/Kolkata, UTC+5:30) wall-clock time. */
export function parseIstDeadline(value: string): Date {
  if (NAIVE_LOCAL_DATETIME.test(value)) {
    const withSeconds = value.length === 16 ? `${value}:00` : value;
    return new Date(`${withSeconds}+05:30`);
  }
  return new Date(value);
}

/** Parses a server-generated SQLite `CURRENT_TIMESTAMP` value, which is UTC with no zone marker. */
export function parseServerTimestamp(value: string): Date {
  if (SQLITE_UTC_TIMESTAMP.test(value)) return new Date(`${value.replace(" ", "T")}Z`);
  return new Date(value);
}

export type OverdueInput = { status: string; dueAt: string };

/** Canonical "overdue" definition: not completed, and the IST deadline has already passed. */
export function isTaskOverdue(task: OverdueInput, now = new Date()): boolean {
  return task.status !== "Completed" && parseIstDeadline(task.dueAt).getTime() < now.getTime();
}

/** Canonical "due within N hours" definition: open, not already overdue, deadline inside the window. */
export function isTaskDueWithinHours(task: OverdueInput, hours: number, now = new Date()): boolean {
  if (task.status === "Completed" || isTaskOverdue(task, now)) return false;
  return parseIstDeadline(task.dueAt).getTime() <= now.getTime() + hours * 3600000;
}

/** Formats a Date as its IST (Asia/Kolkata) calendar-day key, e.g. "2026-06-15". */
export function istDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
}

export function relativeDeadlineLabel(task: OverdueInput, now = new Date()): string {
  if (task.status === "Completed") return "Completed";
  const deadline = parseIstDeadline(task.dueAt);
  const diffMs = deadline.getTime() - now.getTime();
  if (diffMs < 0) {
    const days = Math.max(1, Math.ceil(Math.abs(diffMs) / 86400000));
    return `${days} day${days === 1 ? "" : "s"} overdue`;
  }
  // Compare IST calendar days (not raw 24h buckets) so "due today"/"due tomorrow"
  // match what a person in India actually sees on their calendar, regardless of what
  // time of day "now" happens to be.
  const deadlineDay = istDateKey(deadline);
  if (deadlineDay === istDateKey(now)) return "Due today";
  if (deadlineDay === istDateKey(new Date(now.getTime() + 86400000))) return "Due tomorrow";
  const days = Math.ceil(diffMs / 86400000);
  return `${days} day${days === 1 ? "" : "s"} left`;
}
