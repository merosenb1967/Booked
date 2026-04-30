import type { DiningActionRecord } from "./plannerTypes";
import { calendarMockHost } from "./brand";

export interface CalendarAdapter {
  createPlaceholder(reservation: DiningActionRecord): {
    label: string;
    url: string;
  };
}

export const mockCalendarAdapter: CalendarAdapter = {
  createPlaceholder(reservation) {
    return {
      label: "Google Calendar placeholder",
      url: `https://${calendarMockHost}/google?restaurant=${encodeURIComponent(
        reservation.name,
      )}&time=${encodeURIComponent(reservation.selectedTime ?? reservation.preferredTime)}`,
    };
  },
};
