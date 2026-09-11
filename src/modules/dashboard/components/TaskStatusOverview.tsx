"use client";

import { PanelHead, type Task } from "../../../erp-app";
import { taskStatusCounts } from "../utils";
import { TASK_STATUSES } from "../types";

export default function TaskStatusOverview({
  tasks,
  goTo,
}: {
  tasks: Task[];
  goTo: (page: string, filters?: { status?: string; department?: string }) => void;
}) {
  const counts = taskStatusCounts(tasks);
  const max = Math.max(1, ...TASK_STATUSES.map((status) => counts[status]));
  return (
    <section className="panel task-status-panel">
      <PanelHead title="Task status" text="Where every open and completed task currently stands" />
      {tasks.length ? (
        <div className="task-status-list">
          {TASK_STATUSES.map((status) => (
            <button key={status} className="task-status-row" onClick={() => goTo("Tasks", { status })}>
              <span className="task-status-label">{status}</span>
              <span className="task-status-bar">
                <i style={{ width: `${(counts[status] / max) * 100}%` }} className={`bar-${status.toLowerCase().replaceAll(" ", "-")}`} />
              </span>
              <span className="task-status-count">{counts[status]}</span>
            </button>
          ))}
        </div>
      ) : (
        <p className="muted-note">No tasks recorded in this view yet.</p>
      )}
    </section>
  );
}
