import React from "react";
import { BookingResolverScreen } from "../screens/BookingResolverScreen";

export function BookingResolverFlow({ bookingContext, onBack, onSelectTime }) {
  if (!bookingContext) {
    return null;
  }

  return (
    <BookingResolverScreen
      recommendation={bookingContext.recommendation}
      candidates={bookingContext.candidates}
      onBack={onBack}
      onSelectTime={onSelectTime}
    />
  );
}
