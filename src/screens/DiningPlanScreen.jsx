import React from "react";
import { SectionHeader } from "../components/SectionHeader";
import { PlanCard } from "../components/PlanCard";

export function DiningPlanScreen({ plan, onRefresh, onBook, onSwap, onSkip }) {
  return (
    <section className="screen active">
      <SectionHeader
        kicker="1. Home / Dining Plan"
        title="Dining Plan"
        action={
          <button className="ghost-button" onClick={onRefresh} type="button">
            Refresh plan
          </button>
        }
      />

      <div className="plan-grid">
        {plan.map((entry) => (
          <PlanCard
            key={entry.id}
            plan={entry}
            onBook={onBook}
            onSwap={onSwap}
            onSkip={onSkip}
          />
        ))}
      </div>
    </section>
  );
}
