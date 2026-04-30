import React from "react";
import { SectionHeader } from "../components/SectionHeader";
import { PlanCard } from "../components/PlanCard";
import { appName } from "../lib/brand";

export function OpportunitiesScreen({
  opportunities,
  sourcesById,
  plan,
  opportunityTone,
  onBook,
  onSwap,
  onSkip,
}) {
  return (
    <section className="screen active">
      <SectionHeader
        kicker="2. Opportunities"
        title="Good moments to move now"
        aside={<span className="live-pill">{opportunities.length} live windows</span>}
      />

      <div className="card">
        <div className="swap-topline">
          <span className="pill">Same {appName}</span>
          <span className="tag">Persona-tuned</span>
        </div>
        <p className="subtitle">{opportunityTone}</p>
      </div>

      <div className="card opportunity-stack">
        {opportunities.map((opportunity) => (
          <article className="opportunity-item" key={opportunity.id}>
            <div className="swap-topline">
              <span className="pill">Opportunity</span>
              <span className="tag">{Math.round(opportunity.boost * 100)} signal</span>
            </div>
            <strong className="opportunity-title">{opportunity.title}</strong>
            <p>{opportunity.summary}</p>
            <div className="reason-list">
              {opportunity.sourceIds.map((sourceId) => (
                <div className="reason-chip" key={sourceId}>
                  {sourcesById[sourceId]?.publisher ?? sourceId}
                </div>
              ))}
            </div>
            <span className="tag">
              Live {opportunity.startDate} to {opportunity.endDate}
            </span>
          </article>
        ))}
      </div>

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
