import React from "react";

export function getReservationStatusLabel(status) {
  if (status === "booked") {
    return "Reserved";
  }

  if (status === "modified") {
    return "Modified";
  }

  if (status === "cancelled") {
    return "Cancelled";
  }

  return status === "skipped" ? "Skipped" : status;
}

export function ReservationDetailCard({
  reservation,
  compact = false,
  onAddToCalendar,
  onBook,
  onCancel,
  onManage,
  onRefresh,
}) {
  const isBooked = reservation.status === "booked";
  const isCancelled = reservation.status === "cancelled";
  const isModified = reservation.platformStatus === "modified";
  const canBook = !isBooked;
  const canManage = isBooked;

  return (
    <article
      className={`card reservation-detail-card ${isCancelled ? "cancelled" : ""} ${
        isModified ? "modified" : ""
      }`}
    >
      <div className="reservation-topline">
        <span className="pill">
          {isModified ? "Modified" : getReservationStatusLabel(reservation.status)}
        </span>
        <span className="tag">{reservation.bookingPlatform}</span>
      </div>

      <h3>{reservation.name}</h3>
      <p className="subtitle">
        {reservation.meal} • {reservation.cuisine} • {reservation.neighborhood}
      </p>
      <p className="reservation-supporting-copy">
        {reservation.reservationDate ?? "Date pending"} •{" "}
        {reservation.selectedTime ?? reservation.preferredTime} • party of{" "}
        {reservation.partySize ?? 2}
      </p>

      <div className="meta-grid">
        <div className="meta-item">
          <span className="tag">Platform</span>
          <strong>{reservation.bookingPlatform}</strong>
        </div>
        <div className="meta-item">
          <span className="tag">Status</span>
          <strong>{reservation.platformStatus ?? reservation.status}</strong>
        </div>
        <div className="meta-item">
          <span className="tag">External Ref</span>
          <strong>{reservation.externalReference ?? reservation.confirmationCode ?? "Pending"}</strong>
        </div>
        <div className="meta-item">
          <span className="tag">Booking Link</span>
          <strong>{reservation.bookingLink ?? reservation.bookingUrl}</strong>
        </div>
      </div>

      <div className="terms-panel">
        <div>
          <span className="tag">Platform terms</span>
          <strong>{reservation.requiresCard ? "Credit card required" : "No card hold shown"}</strong>
        </div>
        <p>
          {reservation.cancellationDeadline
            ? `Cancel by ${reservation.cancellationDeadline}.`
            : "Cancellation deadline not shown by the mock platform."}
          {" "}
          {reservation.cancellationFee
            ? `${reservation.cancellationFee}.`
            : "No cancellation fee shown."}
        </p>
      </div>

      {!compact && reservation.whyPicked ? (
        <div className="why-picked compact-why">
          <span className="tag">Why it was picked</span>
          <p>{reservation.whyPicked}</p>
        </div>
      ) : null}

      {reservation.managementNote ? (
        <div className="why-picked compact-why">
          <span className="tag">Last platform handoff</span>
          <p>{reservation.managementNote}</p>
        </div>
      ) : null}

      <div className="reservation-actions reservation-management-actions">
        <button
          className="action-button"
          disabled={!canBook}
          onClick={() => onBook?.(reservation.id)}
          type="button"
        >
          Book
        </button>
        <button
          className="swap-button"
          disabled={!canManage}
          onClick={() => onManage?.(reservation.id, "manage")}
          type="button"
        >
          Manage in {reservation.bookingPlatform}
        </button>
        <button
          className="skip-button reservation-cancel-button"
          disabled={!canManage}
          onClick={() => onCancel?.(reservation.id, "cancel")}
          type="button"
        >
          Cancel in {reservation.bookingPlatform}
        </button>
      </div>

      <div className="reservation-actions">
        <button
          className="swap-button"
          disabled={!isBooked}
          onClick={() => onAddToCalendar?.(reservation.id)}
          type="button"
        >
          Add to Calendar
        </button>
        <button className="ghost-button" onClick={() => onRefresh?.(reservation.id)} type="button">
          Refresh details
        </button>
      </div>

      {reservation.calendarPlaceholderUrl ? (
        <div className="why-picked compact-why">
          <span className="tag">Calendar Placeholder</span>
          <p>{reservation.calendarPlaceholderUrl}</p>
        </div>
      ) : null}
    </article>
  );
}
