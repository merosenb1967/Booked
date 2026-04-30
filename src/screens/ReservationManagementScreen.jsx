import React, { useEffect, useState } from "react";
import { SectionHeader } from "../components/SectionHeader";

function getActionCopy(actionType) {
  return actionType === "manage"
    ? {
        title: "Manage Reservation",
        verb: "manage",
        confirmLabel: "Update Booked record",
        handoffLabel: "Manage in platform mock",
      }
    : {
        title: "Cancel Reservation",
        verb: "cancel",
        confirmLabel: "Mark as canceled",
        handoffLabel: "Cancel in platform mock",
      };
}

export function ReservationManagementScreen({
  context,
  onBack,
  onContinueToPlatform,
  onConfirmResult,
}) {
  const { reservation, handoff, awaitingConfirmation } = context;
  const copy = getActionCopy(handoff.actionType);
  const [changeDraft, setChangeDraft] = useState({
    dateLabel: handoff.proposedChanges?.dateLabel ?? reservation.reservationDate ?? "2026-04-24",
    timeLabel: handoff.proposedChanges?.timeLabel ?? reservation.selectedTime ?? reservation.preferredTime,
    partySize: handoff.proposedChanges?.partySize ?? reservation.partySize ?? 2,
  });

  useEffect(() => {
    setChangeDraft({
      dateLabel: handoff.proposedChanges?.dateLabel ?? reservation.reservationDate ?? "2026-04-24",
      timeLabel: handoff.proposedChanges?.timeLabel ?? reservation.selectedTime ?? reservation.preferredTime,
      partySize: handoff.proposedChanges?.partySize ?? reservation.partySize ?? 2,
    });
  }, [handoff, reservation]);

  return (
    <section className="screen active">
      <SectionHeader
        kicker="Reservation Control Center"
        title={copy.title}
        action={
          <button className="ghost-button" onClick={onBack} type="button">
            Back to Upcoming
          </button>
        }
      />

      <article className="card booking-focus">
        <div className="swap-topline">
          <span className="pill">{reservation.bookingPlatform}</span>
          <span className="tag">{reservation.platformStatus ?? "confirmed"}</span>
        </div>
        <h3>{reservation.name}</h3>
        <p className="subtitle">
          {reservation.meal} • {reservation.selectedTime ?? reservation.preferredTime} • party of{" "}
          {reservation.partySize ?? 2}
        </p>

        <div className="meta-grid">
          <div className="meta-item">
            <span className="tag">Platform</span>
            <strong>{handoff.platform}</strong>
          </div>
          <div className="meta-item">
            <span className="tag">External Reference</span>
            <strong>{handoff.externalReference}</strong>
          </div>
          <div className="meta-item">
            <span className="tag">Booking Link</span>
            <strong>{reservation.bookingUrl}</strong>
          </div>
          <div className="meta-item">
            <span className="tag">Handoff</span>
            <strong>{handoff.handoffUrl}</strong>
          </div>
        </div>

        {handoff.proposedChanges ? (
          <div className="why-picked compact-why">
            <span className="tag">Mock change request</span>
            <p>
              Change to {handoff.proposedChanges.dateLabel} at{" "}
              {handoff.proposedChanges.timeLabel} for party of{" "}
              {handoff.proposedChanges.partySize}.
            </p>
          </div>
        ) : (
          <div className="why-picked compact-why">
            <span className="tag">Mock cancel request</span>
            <p>
              Open the mocked {handoff.platform} flow, cancel the reservation there, then return to
              Booked to confirm the outcome.
            </p>
          </div>
        )}

        {reservation.requiresCard || reservation.cancellationDeadline || reservation.cancellationFee ? (
          <div className="terms-panel">
            <div>
              <span className="tag">Platform terms</span>
              <strong>
                {reservation.requiresCard ? "Credit card required" : "No card hold shown"}
              </strong>
            </div>
            <p>
              {reservation.cancellationDeadline
                ? `Cancel by ${reservation.cancellationDeadline}.`
                : "No deadline shown."}
              {" "}
              {reservation.cancellationFee
                ? `${reservation.cancellationFee}.`
                : "No fee shown by the mock platform."}
            </p>
          </div>
        ) : null}

        <div className="why-picked compact-why">
          <span className="tag">How this works</span>
          <p>
            Booked keeps the reservation organized, while {handoff.platform} remains the system of
            record. We update this local record only after you confirm the platform change worked.
          </p>
        </div>

        {!awaitingConfirmation ? (
          <div className="swap-actions">
            <button className="action-button" onClick={onContinueToPlatform} type="button">
              {copy.handoffLabel}
            </button>
          </div>
        ) : (
          <div className="reservation-confirm-panel">
            <span className="tag">Back in Booked</span>
            <p>
              Did the {handoff.platform} mock {copy.verb} action succeed? If yes, confirm the
              details below so Booked stays in sync.
            </p>

            {handoff.actionType === "manage" ? (
              <div className="reservation-update-form">
                <label>
                  Updated date
                  <input
                    type="text"
                    value={changeDraft.dateLabel}
                    onChange={(event) =>
                      setChangeDraft((current) => ({
                        ...current,
                        dateLabel: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  Updated time
                  <input
                    type="text"
                    value={changeDraft.timeLabel}
                    onChange={(event) =>
                      setChangeDraft((current) => ({
                        ...current,
                        timeLabel: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  Party size
                  <input
                    min="1"
                    type="number"
                    value={changeDraft.partySize}
                    onChange={(event) =>
                      setChangeDraft((current) => ({
                        ...current,
                        partySize: Number(event.target.value),
                      }))
                    }
                  />
                </label>
              </div>
            ) : null}

            <div className="plan-actions">
              <button
                className="action-button"
                onClick={() => onConfirmResult(true, changeDraft)}
                type="button"
              >
                {copy.confirmLabel}
              </button>
              <button
                className="swap-button"
                onClick={() => onConfirmResult(false)}
                type="button"
              >
                No, keep local record
              </button>
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
