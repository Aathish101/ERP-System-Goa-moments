"use client";

import { EmptyState, PanelHead, TaskTable, type Task } from "../../../erp-app";
import { priorityQueue } from "../utils";

export default function PriorityTasks({
  tasks,
  goTo,
  title = "Priority work",
  text = "Live tasks sorted by urgency: overdue and blocked items surface first",
}: {
  tasks: Task[];
  goTo: (page: string, filters?: { status?: string; department?: string }) => void;
  title?: string;
  text?: string;
}) {
  const queue = priorityQueue(tasks, 8);
  return (
    <section className="panel task-panel">
      <PanelHead title={title} text={text}>
        <button className="text-btn" onClick={() => goTo("Tasks")}>
          View all →
        </button>
      </PanelHead>
      {queue.length ? (
        <TaskTable tasks={queue} onTask={(task) => goTo("Tasks", { status: task.status })} />
      ) : (
        <EmptyState icon="tasks" title="Nothing needs urgent attention" text="Overdue, blocked, and high-priority tasks will appear here as soon as they exist." />
      )}
    </section>
  );
}
