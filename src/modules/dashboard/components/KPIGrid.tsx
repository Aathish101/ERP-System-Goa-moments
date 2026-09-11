"use client";

import { Stat } from "../../../erp-app";

export type KpiCard = { label: string; value: string; note: string; icon: string; compact?: boolean };

export default function KPIGrid({ cards }: { cards: KpiCard[] }) {
  return (
    <section className="stats-grid">
      {cards.map((card) => (
        <Stat key={card.label} label={card.label} value={card.value} note={card.note} icon={card.icon} compact={card.compact} />
      ))}
    </section>
  );
}
