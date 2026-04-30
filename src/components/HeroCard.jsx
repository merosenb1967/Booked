import React from "react";
import { appTagline } from "../lib/brand";

export function HeroCard({
  city,
  planCount,
  availabilitySummary,
  plannerSummary,
  modeLabel,
  bookingLabel,
  title,
  text,
}) {
  return (
    <header className="hero-card">
      <div className="hero-copy">
        <p className="eyebrow">Personal dining concierge</p>
        <h1>{title}</h1>
        <p className="hero-text">{text}</p>
        <p className="hero-note">{appTagline}</p>
      </div>

      <div className="hero-stats">
        <div>
          <span className="stat-label">City</span>
          <strong>{city}</strong>
        </div>
        <div>
          <span className="stat-label">Current Plan</span>
          <strong>{planCount} curated picks</strong>
        </div>
      </div>

      <div className="summary-panel hero-summary">
        <div>
          <span className="summary-label">Availability Window</span>
          <strong>{availabilitySummary}</strong>
        </div>
        <div>
          <span className="summary-label">Mode</span>
          <strong>{plannerSummary}</strong>
        </div>
        <div>
          <span className="summary-label">Persona Lens</span>
          <strong>{modeLabel}</strong>
        </div>
        <div>
          <span className="summary-label">Booking Style</span>
          <strong>{bookingLabel}</strong>
        </div>
      </div>
    </header>
  );
}
