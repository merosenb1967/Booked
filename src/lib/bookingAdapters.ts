import type {
  BookingConfirmation,
  BookingPlatform,
  BookingTimeCandidate,
  DiningActionRecord,
  PlannerRecommendation,
  ReservationManagementAction,
  ReservationManagementHandoff,
} from "./plannerTypes";
import { createMockBookingCandidates } from "./bookingMocks";

export interface BookingAdapter {
  platform: BookingPlatform;
  resolveAvailability(recommendation: PlannerRecommendation): BookingTimeCandidate[];
  confirmBooking(
    recommendation: PlannerRecommendation,
    candidate: BookingTimeCandidate,
  ): BookingConfirmation;
  createReservationManagementHandoff(
    reservation: DiningActionRecord,
    actionType: ReservationManagementAction,
  ): ReservationManagementHandoff;
}

function createMockAdapter(platform: BookingPlatform): BookingAdapter {
  return {
    platform,
    resolveAvailability(recommendation) {
      return createMockBookingCandidates(recommendation);
    },
    confirmBooking(recommendation, candidate) {
      const codePrefix = platform.slice(0, 2).toUpperCase();
      const restaurantPrefix = recommendation.id.replace(/[^a-z]/gi, "").slice(0, 4).toUpperCase();
      const confirmationCode = `${codePrefix}-${restaurantPrefix}-${candidate.id.slice(-1)}7`;

      return {
        confirmationCode,
        externalReference: `${platform.toUpperCase()}-${confirmationCode}`,
        handoffLabel: `${platform} mock handoff`,
        handoffUrl: candidate.handoffUrl,
      };
    },
    createReservationManagementHandoff(reservation, actionType) {
      const platformSlug = platform.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const externalReference =
        reservation.externalReference ??
        reservation.confirmationCode ??
        `${platform.toUpperCase()}-${reservation.id.slice(-8)}`;
      const actionSlug = actionType === "manage" ? "manage" : "cancel";
      const proposedChanges =
        actionType === "manage"
          ? {
              dateLabel: reservation.reservationDate ?? "2026-04-24",
              timeLabel: reservation.occasionType === "dinner" ? "8:00 PM" : "11:30 AM",
              partySize: (reservation.partySize ?? 2) + 1,
            }
          : undefined;

      return {
        actionType,
        platform,
        handoffUrl: `https://bookings.booked.mock/${platformSlug}/${actionSlug}/${externalReference}`,
        handoffLabel: `${platform} ${actionSlug} mock handoff`,
        externalReference,
        platformStatus: "pending_handoff",
        proposedChanges,
      };
    },
  };
}

const adapters: Record<BookingPlatform, BookingAdapter> = {
  OpenTable: createMockAdapter("OpenTable"),
  Resy: createMockAdapter("Resy"),
  Tock: createMockAdapter("Tock"),
  Direct: createMockAdapter("Direct"),
};

export function getBookingAdapter(platform: BookingPlatform): BookingAdapter {
  return adapters[platform];
}
