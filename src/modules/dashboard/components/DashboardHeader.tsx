"use client";

import { PageHead, RoleChip, formatDate, type ERPData } from "../../../erp-app";

export default function DashboardHeader({
  data,
  title,
  text,
  openTask,
}: {
  data: ERPData;
  title: string;
  text: string;
  openTask?: () => void;
}) {
  return (
    <PageHead kicker={formatDate(new Date().toISOString(), true)} title={title} text={text}>
      <div className="dashboard-header-actions">
        <span className="live-refresh-tag" title="Data refreshes automatically every 60 seconds">
          <i /> Refreshes every minute
        </span>
        <span className="header-user-tag">
          {data.user.name} <RoleChip role={data.user.role} />
        </span>
        {data.permissions.canAssign && openTask && (
          <button className="primary-btn" onClick={openTask}>
            ＋ Assign task
          </button>
        )}
      </div>
    </PageHead>
  );
}
