import React from "react";
import { ReservationDetailCard } from "../components/ReservationDetailCard";
import { SectionHeader } from "../components/SectionHeader";

export function UpcomingScreen({
  actions,
  onAddToCalendar,
  onBook,
  onCancel,
  onManage,
  onOpenReservation,
  onRefresh,
}) {
  return (
    <section className="screen active">
      <SectionHeader
        kicker="4. Upcoming Reservations"
        title="Upcoming"
        aside={<span className="live-pill">{actions.length} actions</span>}
      />

      <div className="card ledger-card">
        <div className="ledger-list">
          {actions.length ? (
            actions.map((reservation) => (
              <div
                key={`${reservation.id}-${reservation.status}`}
                className="reservation-list-entry"
              >
                <ReservationDetailCard
                  compact
                  reservation={reservation}
                  onAddToCalendar={onAddToCalendar}
                  onBook={onBook}
                  onCancel={onCancel}
                  onManage={onManage}
                  onRefresh={onRefresh}
                />
                <button
                  className="ghost-button reservation-detail-link"
                  onClick={() => onOpenReservation(reservation.id)}
                  type="button"
                >
                  Open reservation details
                </button>
              </div>
            ))
          ) : (
            <p className="empty-state">
              Nothing booked yet. Use <strong>Find Best Time &amp; Book</strong> from your
              dining plan to stage upcoming dining actions.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
