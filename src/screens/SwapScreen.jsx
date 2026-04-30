import React from "react";
import { SectionHeader } from "../components/SectionHeader";

function SwapOptionCard({ option, onConfirmSwap }) {
  const topReasons = option.reasonBreakdown.slice(0, 2);

  return (
    <article className="swap-option">
      <div className="swap-topline">
        <span className="pill">{option.meal} option</span>
        <span className="tag">{option.score} score</span>
      </div>
      <h3>{option.name}</h3>
      <p className="subtitle">
        {option.cuisine} in {option.neighborhood}
      </p>

      <div className="meta-grid">
        <div className="meta-item">
          <span className="tag">Preferred Time</span>
          <strong>{option.preferredTime}</strong>
        </div>
        <div className="meta-item">
          <span className="tag">Availability</span>
          <strong>{option.availabilityWindow}</strong>
        </div>
        <div className="meta-item">
          <span className="tag">Price</span>
          <strong>{"$".repeat(option.priceTier)}</strong>
        </div>
        <div className="meta-item">
          <span className="tag">Novelty</span>
          <strong>{Math.round(option.noveltyScore * 100)} fresh</strong>
        </div>
      </div>

      <div className="why-picked">
        <span className="tag">Why This Was Picked</span>
        <p className="rationale">{option.whyPicked}</p>
      </div>

      <div className="reason-list">
        {topReasons.map((reason) => (
          <div className="reason-chip" key={reason.label}>
            {reason.label}
          </div>
        ))}
      </div>

      <div className="swap-actions">
        <button
          className="action-button"
          onClick={() => onConfirmSwap(option.id)}
          type="button"
        >
          Use This Swap
        </button>
      </div>
    </article>
  );
}

export function SwapScreen({ currentChoice, options, onConfirmSwap }) {
  return (
    <section className="screen active">
      <SectionHeader
        kicker="3. Swap Flow"
        title="Swap Recommendation"
        aside={
          <span className="live-pill">
            {currentChoice ? `${currentChoice.meal} alternatives ready` : "Choose a plan to swap"}
          </span>
        }
      />

      <article className="swap-focus card">
        {currentChoice ? (
          <>
            <div className="swap-topline">
              <span className="pill">Current {currentChoice.meal}</span>
              <span className="tag">{currentChoice.score} concierge score</span>
            </div>
            <h3>{currentChoice.name}</h3>
            <p className="subtitle">
              {currentChoice.cuisine} in {currentChoice.neighborhood}
            </p>
            <p className="plan-supporting-copy">{currentChoice.bookingPlatform} booking handoff</p>
            <div className="why-picked">
              <span className="tag">Planner Selection</span>
              <p className="rationale">{currentChoice.whyPicked}</p>
            </div>
          </>
        ) : (
          <p className="empty-state">
            Tap <strong>Swap</strong> on a recommendation to compare alternate options.
          </p>
        )}
      </article>

      <div className="swap-options">
        {options.map((option) => (
          <SwapOptionCard key={option.id} option={option} onConfirmSwap={onConfirmSwap} />
        ))}
      </div>
    </section>
  );
}
