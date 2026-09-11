"use client";

import { NavIcon, PanelHead, Progress, departmentTone, type DepartmentSummary } from "../../../erp-app";

function flagsFor(summary: DepartmentSummary) {
  const flags: string[] = [];
  if (summary.blockedTasks > 0) flags.push("Blocked work");
  if (summary.reviewTasks > 0) flags.push("Review pending");
  if (summary.overdueTasks > 0) flags.push("Overdue");
  if (summary.activeTasks === 0 && summary.teamSize > 0) flags.push("No active work");
  return flags;
}

export default function DepartmentPerformance({ summaries, title = "Department performance", text = "Team size, attendance, and task progress per department" }: { summaries: DepartmentSummary[]; title?: string; text?: string }) {
  return (
    <section className="section-block">
      <PanelHead title={title} text={text} />
      <div className="department-grid detailed">
        {summaries.map((item) => {
          const flags = flagsFor(item);
          return (
            <article className={`department-card ${departmentTone[item.department]}`} key={item.department}>
              <div className="department-top">
                <div className="department-icon">
                  <NavIcon name={item.department.toLowerCase()} />
                </div>
                <div>
                  <span>{item.department.toUpperCase()}</span>
                  <h3>{item.lead}</h3>
                  <p>Department lead</p>
                </div>
              </div>
              <div className="department-metrics">
                <div>
                  <strong>{item.teamSize}</strong>
                  <span>People</span>
                </div>
                <div>
                  <strong>{item.present}</strong>
                  <span>Present</span>
                </div>
                <div>
                  <strong>{item.activeTasks}</strong>
                  <span>Active tasks</span>
                </div>
              </div>
              <div className="department-progress">
                <div>
                  <span>Overall task progress</span>
                  <strong>{item.averageProgress}%</strong>
                </div>
                <Progress value={item.averageProgress} simple />
              </div>
              {flags.length > 0 && (
                <div className="department-flags">
                  {flags.map((flag) => (
                    <span className="department-flag" key={flag}>
                      {flag}
                    </span>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
