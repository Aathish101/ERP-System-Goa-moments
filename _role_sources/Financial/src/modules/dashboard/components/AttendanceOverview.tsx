"use client";

import { Kpi, PanelHead } from "../../../erp-app";
import type { AttendanceSnapshot } from "../utils";

export default function AttendanceOverview({ snapshot, scopeLabel }: { snapshot: AttendanceSnapshot; scopeLabel: string }) {
  return (
    <section className="panel">
      <PanelHead title="Attendance today" text={`${scopeLabel} · clock-in and clock-out events recorded today`} />
      <div className="attendance-kpis">
        <Kpi label="Headcount" value={snapshot.headcount} />
        <Kpi label="Clocked in" value={snapshot.present} />
        <Kpi label="Working now" value={snapshot.working} />
        <Kpi label="Not clocked in" value={snapshot.notClockedIn} />
      </div>
    </section>
  );
}
