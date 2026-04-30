import React from "react";

export function PlanCard({ plan, onBook, onSwap, onSkip }) {
  const topReasons = plan.reasonBreakdown.slice(0, 3);
  const conciseScore = `${plan.score} concierge score`;

  return (
    <article className="plan-card">
      <div className="plan-topline">
        <span className="pill">{plan.meal}</span>
        <span className="tag">{conciseScore}</span>
      </div>
      <h3>{plan.name}</h3>
      <p className="subtitle">
        {plan.cuisine} in {plan.neighborhood}
      </p>
      {plan.scheduledLabel ? <p className="plan-supporting-copy">{plan.scheduledLabel}</p> : null}
      <p className="plan-supporting-copy">{plan.bookingPlatform} booking handoff</p>

      <div className="meta-grid">
        <div className="meta-item">
          <span className="tag">Preferred Window</span>
          <strong>{plan.preferredTimeWindow}</strong>
        </div>
        <div className="meta-item">
          <span className="tag">Preferred Time</span>
          <strong>{plan.preferredTime}</strong>
        </div>
        <div className="meta-item">
          <span className="tag">Availability Window</span>
          <strong>{plan.availabilityWindow}</strong>
        </div>
        <div className="meta-item">
          <span className="tag">Price</span>
          <strong>{"$".repeat(plan.priceTier)}</strong>
        </div>
        <div className="meta-item">
          <span className="tag">Novelty</span>
          <strong>{Math.round(plan.noveltyScore * 100)} fresh</strong>
        </div>
      </div>

      <div className="confidence-bar">
        <div className="plan-topline">
          <span className="confidence-label">Confidence Level</span>
          <strong>{plan.confidence}%</strong>
        </div>
        <div className="bar-track">
          <div className="bar-fill" style={{ width: `${plan.confidence}%` }} />
        </div>
      </div>

      <div className="why-picked">
        <span className="tag">Why This Was Picked</span>
        <p className="rationale">{plan.whyPicked}</p>
      </div>

      {plan.dineWithSummary ? (
        <div className="why-picked compact-why">
          <span className="tag">Dine With Signal</span>
          <p>{plan.dineWithSummary}</p>
        </div>
      ) : null}

      {plan.opportunitySummary ? (
        <div className="why-picked compact-why">
          <span className="tag">Opportunity</span>
          <p>{plan.opportunitySummary}</p>
        </div>
      ) : null}

      <div className="reason-list">
        {topReasons.map((reason) => (
          <div className="reason-chip" key={reason.label}>
            {reason.label}
          </div>
        ))}
      </div>

      <div className="plan-actions">
        <button className="action-button" onClick={() => onBook(plan.id)} type="button">
          Find Best Time &amp; Book
        </button>
        <button className="swap-button" onClick={() => onSwap(plan.id)} type="button">
          Swap
        </button>
        <button className="skip-button" onClick={() => onSkip(plan.id)} type="button">
          Skip
        </button>
      </div>
    </article>
  );
}
