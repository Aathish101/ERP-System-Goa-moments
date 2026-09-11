"use client";

import { ActivityRow, EmptyState, PanelHead, type Activity } from "../../../erp-app";

export default function RecentActivity({ activity, limit = 7 }: { activity: Activity[]; limit?: number }) {
  return (
    <section className="panel activity-panel">
      <PanelHead title="Recent activity" text="Actual task and attendance events, most recent first" />
      {activity.length ? (
        <div className="activity-list">
          {activity.slice(0, limit).map((item, index) => (
            <ActivityRow key={`${item.occurred_at}-${index}`} item={item} />
          ))}
        </div>
      ) : (
        <EmptyState icon="pulse" title="No activity recorded yet" text="Clock-ins, assignments, and progress updates will form the real audit trail here." />
      )}
    </section>
  );
}
