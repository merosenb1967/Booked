import React from "react";
import { SectionHeader } from "../components/SectionHeader";

export function BookingResolverScreen({
  recommendation,
  candidates,
  onBack,
  onSelectTime,
}) {
  return (
    <section className="screen active">
      <SectionHeader
        kicker="Booking Handoff"
        title="Find Best Time"
        action={
          <button className="ghost-button" onClick={onBack} type="button">
            Back to plan
          </button>
        }
      />

      <article className="card booking-focus">
        <div className="swap-topline">
          <span className="pill">{recommendation.meal}</span>
          <span className="tag">{recommendation.bookingPlatform}</span>
        </div>
        <h3>{recommendation.name}</h3>
        <p className="subtitle">
          {recommendation.cuisine} in {recommendation.neighborhood}
        </p>
        <div className="why-picked">
          <span className="tag">Availability Resolver</span>
          <p className="rationale">
            We mocked 2-4 candidate times based on the restaurant platform and your preferred
            dining window. Pick one to continue into the booking handoff flow.
          </p>
        </div>
      </article>

      <div className="swap-options">
        {candidates.map((candidate) => (
          <article className="swap-option" key={candidate.id}>
            <div className="swap-topline">
              <span className="pill">{candidate.timeLabel}</span>
              <span className="tag">{candidate.platform}</span>
            </div>
            <div className="meta-grid">
              <div className="meta-item">
                <span className="tag">Availability Window</span>
                <strong>{candidate.availabilityWindow}</strong>
              </div>
              <div className="meta-item">
                <span className="tag">Confidence</span>
                <strong>
                  {candidate.confidenceIndicator} • {candidate.confidenceScore}%
                </strong>
              </div>
            </div>
            <div className="swap-actions">
              <button
                className="action-button"
                onClick={() => onSelectTime(candidate)}
                type="button"
              >
                Continue with {candidate.timeLabel}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
