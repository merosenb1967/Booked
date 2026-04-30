import React from "react";
import { BookingConfirmationScreen } from "../screens/BookingConfirmationScreen";

export function BookingConfirmationFlow({
  bookingContext,
  selectedBookingTime,
  onBack,
  onConfirm,
  onContinueToPlatform,
}) {
  if (!bookingContext || !selectedBookingTime) {
    return null;
  }

  return (
    <BookingConfirmationScreen
      awaitingConfirmation={bookingContext.awaitingConfirmation}
      recommendation={bookingContext.recommendation}
      selectedTime={selectedBookingTime}
      onBack={onBack}
      onConfirm={onConfirm}
      onContinueToPlatform={onContinueToPlatform}
    />
  );
}
