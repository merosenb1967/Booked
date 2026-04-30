import React from "react";
import { ReservationManagementScreen } from "../screens/ReservationManagementScreen";

export function ReservationManagementFlow({
  reservationManagementContext,
  onBack,
  onContinueToPlatform,
  onConfirmResult,
}) {
  if (!reservationManagementContext) {
    return null;
  }

  return (
    <ReservationManagementScreen
      context={reservationManagementContext}
      onBack={onBack}
      onContinueToPlatform={onContinueToPlatform}
      onConfirmResult={onConfirmResult}
    />
  );
}
