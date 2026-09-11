"use client";

import { useState } from "react";
import type { FinanceTaskItem } from "../types";
import { Progress, StatusChip, formatDate, isOverdue } from "../../../erp-app";

export interface FinanceTasksViewProps {
  tasks: FinanceTaskItem[];
  onAddTask: (task: Omit<FinanceTaskItem, "id">) => void;
  onUpdateTask: (id: number, updates: Partial<FinanceTaskItem>) => void;
  notify: (msg: string) => void;
}

const TASK_CATEGORIES = ["Taxation", "Reconciliation", "Audit", "Disbursements", "Reporting"] as const;

export default function FinanceTasksView({
  tasks,
  onAddTask,
  onUpdateTask,
  notify,
}: FinanceTasksViewProps) {
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTask, setEditingTask] = useState<FinanceTaskItem | null>(null);

  // Create form state
  const [createForm, setCreateForm] = useState({
    title: "",
    description: "",
    category: TASK_CATEGORIES[0],
    assigneeName: "Meera Krishnan",
    assigneeInitials: "MK",
    dueAt: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 16),
    priority: "High" as FinanceTaskItem["priority"],
  });

  const [editForm, setEditForm] = useState({
    status: "In progress" as FinanceTaskItem["status"],
    progress: 50,
    latestUpdate: "",
  });

  const filtered = tasks.filter((t) => {
    const matchesStatus = statusFilter === "All" || t.status === statusFilter;
    const matchesCategory = categoryFilter === "All" || t.category === categoryFilter;
    return matchesStatus && matchesCategory;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.title.trim()) {
      notify("Please enter task title");
      return;
    }

    onAddTask({
      title: createForm.title,
      description: createForm.description,
      category: createForm.category,
      assigneeName: createForm.assigneeName,
      assigneeInitials: createForm.assigneeInitials,
      dueAt: new Date(createForm.dueAt).toISOString(),
      priority: createForm.priority,
      status: "To do",
      progress: 0,
      latestUpdate: "Task assigned and queued.",
    });

    notify(`Finance task "${createForm.title}" assigned to ${createForm.assigneeName}`);
    setShowCreateModal(false);
    setCreateForm({
      title: "",
      description: "",
      category: TASK_CATEGORIES[0],
      assigneeName: "Meera Krishnan",
      assigneeInitials: "MK",
      dueAt: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 16),
      priority: "High",
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;

    onUpdateTask(editingTask.id, {
      status: editForm.status,
      progress: editForm.status === "Completed" ? 100 : editForm.progress,
      latestUpdate: editForm.latestUpdate || editingTask.latestUpdate,
    });

    notify(`Task "${editingTask.title}" updated successfully`);
    setEditingTask(null);
  };

  return (
    <div className="finance-module-root">
      <div className="page-head">
        <div>
          <span className="eyebrow">FINANCIAL OPERATIONS & DEADLINES</span>
          <h1>Finance Department Tasks</h1>
          <p>
            Track month-end closing, GST & TDS filings, audit reconciliations, and executive board reporting milestones.
          </p>
        </div>
        <div className="page-actions">
          <button className="primary-btn" onClick={() => setShowCreateModal(true)}>
            + Assign Finance Task
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <section className="panel">
        <div className="filters">
          <div className="filter-tabs">
            {["All", "To do", "In progress", "Review", "Blocked", "Completed"].map((status) => (
              <button
                key={status}
                className={statusFilter === status ? "active" : ""}
                onClick={() => setStatusFilter(status)}
              >
                {status}
                <span>
                  {status === "All" ? tasks.length : tasks.filter((t) => t.status === status).length}
                </span>
              </button>
            ))}
          </div>

          <div className="filters-right-group">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by Category"
            >
              <option value="All">All Categories</option>
              {TASK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tasks Table */}
        <div className="table-wrap">
          <table className="data-table task-table">
            <thead>
              <tr>
                <th>Task Title & Scope</th>
                <th>Category</th>
                <th>Owner / Controller</th>
                <th>Deadline</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((task) => (
                <tr
                  key={task.id}
                  onClick={() => {
                    setEditingTask(task);
                    setEditForm({
                      status: task.status,
                      progress: task.progress,
                      latestUpdate: task.latestUpdate,
                    });
                  }}
                >
                  <td>
                    <strong className="task-title">{task.title}</strong>
                    <span className="task-meta">{task.latestUpdate || task.description}</span>
                  </td>
                  <td>
                    <span className="finance-category-pill">{task.category}</span>
                  </td>
                  <td>
                    <div className="person">
                      <span className="mini-avatar">{task.assigneeInitials}</span>
                      <strong>{task.assigneeName}</strong>
                    </div>
                  </td>
                  <td>
                    <strong>{formatDate(task.dueAt)}</strong>
                  </td>
                  <td>
                    <span
                      className={`priority-chip ${
                        task.priority === "Urgent"
                          ? "urgent"
                          : task.priority === "High"
                          ? "high"
                          : "medium"
                      }`}
                    >
                      {task.priority}
                    </span>
                  </td>
                  <td>
                    <StatusChip status={task.status} />
                  </td>
                  <td>
                    <Progress value={task.progress} />
                  </td>
                  <td>
                    <button className="row-action" title="Update Progress">→</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Assign Task Modal */}
      {showCreateModal && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowCreateModal(false)}>
          <div className="modal">
            <div className="modal-head">
              <div>
                <span className="eyebrow">FINANCE WORKFLOW</span>
                <h2>Assign Finance Operation Task</h2>
              </div>
              <button type="button" onClick={() => setShowCreateModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateSubmit}>
              <div className="field-grid">
                <label className="wide">
                  Task Title
                  <input
                    placeholder="e.g. Q3 Advance Tax Computation & Filing"
                    value={createForm.title}
                    onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Category
                  <select
                    value={createForm.category}
                    onChange={(e) => setCreateForm({ ...createForm, category: e.target.value as any })}
                  >
                    {TASK_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Assignee
                  <select
                    value={createForm.assigneeName}
                    onChange={(e) => {
                      const name = e.target.value;
                      const initials = name.split(" ").map((n) => n[0]).join("");
                      setCreateForm({ ...createForm, assigneeName: name, assigneeInitials: initials });
                    }}
                  >
                    <option value="Meera Krishnan">Meera Krishnan (Senior Controller)</option>
                    <option value="Tanvi Sawant">Tanvi Sawant (Billing Executive)</option>
                    <option value="Gaurav Deshpande">Gaurav Deshpande (AP Specialist)</option>
                    <option value="Pratiksha Naik">Pratiksha Naik (Taxation Analyst)</option>
                    <option value="Rohan Sen">Rohan Sen (CFO)</option>
                  </select>
                </label>
                <label>
                  Deadline
                  <input
                    type="datetime-local"
                    value={createForm.dueAt}
                    onChange={(e) => setCreateForm({ ...createForm, dueAt: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Priority
                  <select
                    value={createForm.priority}
                    onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value as any })}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </label>
                <label className="wide">
                  Work Instructions / Audit Output Expected
                  <textarea
                    rows={3}
                    placeholder="Detailed steps, output format, or portal submission details..."
                    value={createForm.description}
                    onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                  />
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setEditingTask(null)}>
          <div className="modal">
            <div className="modal-head">
              <div>
                <span className="eyebrow">{editingTask.category.toUpperCase()} · {editingTask.assigneeName.toUpperCase()}</span>
                <h2>{editingTask.title}</h2>
              </div>
              <button type="button" onClick={() => setEditingTask(null)}>×</button>
            </div>
            <form onSubmit={handleEditSubmit}>
              {editingTask.description && <p className="task-description">{editingTask.description}</p>}
              <div className="field-grid">
                <label>
                  Status
                  <select
                    value={editForm.status}
                    onChange={(e) => {
                      const st = e.target.value as FinanceTaskItem["status"];
                      setEditForm({ ...editForm, status: st, progress: st === "Completed" ? 100 : editForm.progress });
                    }}
                  >
                    <option value="To do">To do</option>
                    <option value="In progress">In progress</option>
                    <option value="Review">Review</option>
                    <option value="Blocked">Blocked</option>
                    <option value="Completed">Completed</option>
                  </select>
                </label>
                <label>
                  Progress Percentage (%)
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="5"
                    value={editForm.progress}
                    onChange={(e) => setEditForm({ ...editForm, progress: Number(e.target.value) })}
                  />
                </label>
                <label className="wide">
                  Work Progress Update / Audit Note
                  <textarea
                    rows={3}
                    value={editForm.latestUpdate}
                    onChange={(e) => setEditForm({ ...editForm, latestUpdate: e.target.value })}
                  />
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={() => setEditingTask(null)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Save Progress Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
