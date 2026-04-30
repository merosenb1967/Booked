import React from "react";
import { ReservationDetailCard } from "../components/ReservationDetailCard";
import { SectionHeader } from "../components/SectionHeader";

export function ReservationDetailScreen({
  reservation,
  onAddToCalendar,
  onBack,
  onBook,
  onCancel,
  onManage,
  onRefresh,
}) {
  if (!reservation) {
    return null;
  }

  return (
    <section className="screen active">
      <SectionHeader
        kicker="Reservation Detail"
        title="Control center"
        action={
          <button className="ghost-button" onClick={onBack} type="button">
            Back to Upcoming
          </button>
        }
      />

      <ReservationDetailCard
        reservation={reservation}
        onAddToCalendar={onAddToCalendar}
        onBook={onBook}
        onCancel={onCancel}
        onManage={onManage}
        onRefresh={onRefresh}
      />
    </section>
  );
}
