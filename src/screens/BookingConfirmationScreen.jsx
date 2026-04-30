import React from "react";
import { SectionHeader } from "../components/SectionHeader";

export function BookingConfirmationScreen({
  awaitingConfirmation,
  recommendation,
  selectedTime,
  onBack,
  onConfirm,
  onContinueToPlatform,
}) {
  const requiresCard = recommendation.requiresCard;

  return (
    <section className="screen active">
      <SectionHeader
        kicker="Booking Confirmation"
        title="Confirm Mock Booking"
        action={
          <button className="ghost-button" onClick={onBack} type="button">
            Change time
          </button>
        }
      />

      <article className="card booking-focus">
        <div className="swap-topline">
          <span className="pill">{recommendation.bookingPlatform}</span>
          <span className="tag">{selectedTime.confidenceIndicator} confidence</span>
        </div>
        <h3>{recommendation.name}</h3>
        <p className="subtitle">
          {recommendation.meal} • {selectedTime.timeLabel} • {recommendation.neighborhood}
        </p>
        <div className="meta-grid">
          <div className="meta-item">
            <span className="tag">Booking Platform</span>
            <strong>{recommendation.bookingPlatform}</strong>
          </div>
          <div className="meta-item">
            <span className="tag">Mock Handoff</span>
            <strong>{selectedTime.handoffUrl}</strong>
          </div>
        </div>

        {requiresCard || recommendation.cancellationDeadline || recommendation.cancellationFee ? (
          <div className="terms-panel warning">
            <div>
              <span className="tag">Before you continue</span>
              <strong>{requiresCard ? "Credit card required" : "No card hold shown"}</strong>
            </div>
            <p>
              {recommendation.cancellationDeadline
                ? `Cancel by ${recommendation.cancellationDeadline}.`
                : "Cancellation deadline is not shown in the mock platform."}
              {" "}
              {recommendation.cancellationFee
                ? `${recommendation.cancellationFee}.`
                : "No cancellation fee shown."}
            </p>
          </div>
        ) : null}

        <div className="why-picked">
          <span className="tag">Control center model</span>
          <p className="rationale">
            Booked prepares the handoff, but the platform remains the system of record. After the
            mocked platform step, return here to confirm the local reservation record.
          </p>
        </div>

        {!awaitingConfirmation ? (
          <div className="swap-actions">
            <button className="action-button" onClick={onContinueToPlatform} type="button">
              Continue to {recommendation.bookingPlatform} mock
            </button>
          </div>
        ) : (
          <div className="reservation-confirm-panel">
            <span className="tag">Back in Booked</span>
            <p>Did the mocked {recommendation.bookingPlatform} booking succeed?</p>
            <div className="swap-actions">
              <button className="action-button" onClick={onConfirm} type="button">
                Yes, create reservation
              </button>
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
