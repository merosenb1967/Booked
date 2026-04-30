import React from "react";
import {
  cuisineOptions,
  dineWithSourceOptions,
  feedbackMoods,
  neighborhoodOptions,
  personaOptions,
} from "./lib/appConfig";
import { useBookedApp } from "./hooks/useBookedApp";
import { AppHeader } from "./components/AppHeader";
import { BottomNav } from "./components/BottomNav";
import { HeroCard } from "./components/HeroCard";
import { DiningPlanScreen } from "./screens/DiningPlanScreen";
import { OpportunitiesScreen } from "./screens/OpportunitiesScreen";
import { SwapScreen } from "./screens/SwapScreen";
import { UpcomingScreen } from "./screens/UpcomingScreen";
import { PreferencesScreen } from "./screens/PreferencesScreen";
import { FeedbackScreen } from "./screens/FeedbackScreen";
import { TripsScreen } from "./screens/TripsScreen";
import { SourcesScreen } from "./screens/SourcesScreen";
import { ReservationDetailScreen } from "./screens/ReservationDetailScreen";
import { BookingResolverFlow } from "./flows/BookingResolverFlow";
import { BookingConfirmationFlow } from "./flows/BookingConfirmationFlow";
import { ReservationManagementFlow } from "./flows/ReservationManagementFlow";

export default function App() {
  const {
    activeFlow,
    activeScreen,
    availabilitySummary,
    bookingContext,
    currentPlan,
    diningActions,
    feedbackEntries,
    bookingLabel,
    heroCity,
    heroText,
    heroTitle,
    modeLabel,
    opportunities,
    opportunityTone,
    opportunityPlan,
    pastTrips,
    personaPreset,
    personaSummary,
    plannerSummary,
    planningContext,
    reservationManagementContext,
    selectedBookingTime,
    selectedFeedbackMood,
    selectedReservation,
    selectedSourceIds,
    selectedTripRecord,
    sourcesById,
    swapContext,
    swapOptions,
    tripDraft,
    tripDateOptions,
    tripDestinationOptions,
    tripSupported,
    upcomingTrips,
    uiPreferences,
    actions,
  } = useBookedApp();

  const headerTitle =
    activeFlow === "bookingResolver"
      ? "Find Best Time"
      : activeFlow === "bookingConfirmation"
        ? "Confirm Booking"
        : activeFlow === "reservationManagement"
          ? "Manage Reservation"
          : activeScreen === "home"
            ? "Dining Plan"
            : activeScreen === "opportunities"
              ? "Opportunities"
              : activeScreen === "swap"
                ? "Swap"
                : activeScreen === "trips"
                  ? selectedTripRecord?.trip.label ?? "Trips"
                  : activeScreen === "upcoming"
                    ? "Upcoming Reservations"
                    : activeScreen === "reservationDetail"
                      ? "Reservation Detail"
                      : activeScreen === "preferences"
                        ? "Preferences"
                        : activeScreen === "sources"
                          ? "Dine With"
                          : "Feedback";

  const mainContent =
    activeFlow === "bookingResolver" ? (
      <BookingResolverFlow
        bookingContext={bookingContext}
        onBack={actions.exitBookingFlowToPlan}
        onSelectTime={actions.selectBookingTime}
      />
    ) : activeFlow === "bookingConfirmation" ? (
      <BookingConfirmationFlow
        bookingContext={bookingContext}
        selectedBookingTime={selectedBookingTime}
        onBack={actions.backToAvailabilityResolver}
        onConfirm={actions.confirmBooking}
        onContinueToPlatform={actions.continueBookingPlatformHandoff}
      />
    ) : activeFlow === "reservationManagement" ? (
      <ReservationManagementFlow
        reservationManagementContext={reservationManagementContext}
        onBack={actions.exitReservationManagementFlow}
        onContinueToPlatform={actions.continueReservationPlatformHandoff}
        onConfirmResult={actions.confirmReservationManagementResult}
      />
    ) : activeScreen === "home" ? (
      <DiningPlanScreen
        plan={currentPlan}
        onRefresh={actions.refreshPlan}
        onBook={actions.startBookingFlow}
        onSkip={actions.skipRecommendation}
        onSwap={actions.startSwapFlow}
      />
    ) : activeScreen === "opportunities" ? (
      <OpportunitiesScreen
        opportunities={opportunities}
        sourcesById={sourcesById}
        plan={opportunityPlan}
        opportunityTone={opportunityTone}
        onBook={actions.startBookingFlow}
        onSkip={actions.skipRecommendation}
        onSwap={actions.startSwapFlow}
      />
    ) : activeScreen === "swap" ? (
      <SwapScreen
        currentChoice={swapContext}
        options={swapOptions}
        onConfirmSwap={actions.confirmSwap}
      />
    ) : activeScreen === "trips" ? (
      <TripsScreen
        tripDraft={tripDraft}
        tripDateOptions={tripDateOptions}
        tripDestinationOptions={tripDestinationOptions}
        tripSupported={tripSupported}
        upcomingTrips={upcomingTrips}
        pastTrips={pastTrips}
        selectedTripRecord={selectedTripRecord}
        onDraftChange={actions.updateTripDraft}
        onCreateTrip={actions.createTrip}
        onOpenTrip={actions.openTrip}
        onCloseTripDetail={actions.closeTripDetail}
        onBook={actions.startBookingFlow}
        onSkip={actions.skipRecommendation}
        onSwap={actions.startSwapFlow}
        onAddToCalendar={actions.addReservationToCalendar}
      />
    ) : activeScreen === "upcoming" ? (
      <UpcomingScreen
        actions={diningActions}
        onAddToCalendar={actions.addReservationToCalendar}
        onBook={actions.startReservationBookingFlow}
        onCancel={actions.startReservationManagement}
        onManage={actions.startReservationManagement}
        onOpenReservation={actions.openReservationDetail}
        onRefresh={actions.refreshReservationDetails}
      />
    ) : activeScreen === "reservationDetail" ? (
      <ReservationDetailScreen
        reservation={selectedReservation}
        onAddToCalendar={actions.addReservationToCalendar}
        onBack={actions.closeReservationDetail}
        onBook={actions.startReservationBookingFlow}
        onCancel={actions.startReservationManagement}
        onManage={actions.startReservationManagement}
        onRefresh={actions.refreshReservationDetails}
      />
    ) : activeScreen === "preferences" ? (
      <PreferencesScreen
        cuisineOptions={cuisineOptions}
        neighborhoodOptions={neighborhoodOptions}
        personaOptions={personaOptions}
        preferences={uiPreferences}
        selectedPersonaId={uiPreferences.selectedPersonaId}
        personaLabel={personaPreset.label}
        contextLabel={planningContext.label}
        personaSummary={personaSummary}
        onSave={actions.savePreferences}
      />
    ) : activeScreen === "sources" ? (
      <SourcesScreen
        sources={dineWithSourceOptions}
        selectedSourceIds={selectedSourceIds}
        modeLabel={modeLabel}
        onToggleSource={actions.toggleSourcePreference}
      />
    ) : (
      <FeedbackScreen
        moods={feedbackMoods}
        entries={feedbackEntries}
        selectedMood={selectedFeedbackMood}
        onMoodChange={actions.setSelectedFeedbackMood}
        onSubmit={actions.submitFeedback}
      />
    );

  return (
    <div className="app-shell">
      <AppHeader onHome={() => actions.openScreen("home")} title={headerTitle} />

      <HeroCard
        city={heroCity}
        planCount={currentPlan.length}
        availabilitySummary={availabilitySummary}
        plannerSummary={plannerSummary}
        modeLabel={modeLabel}
        bookingLabel={bookingLabel}
        title={heroTitle}
        text={heroText}
      />

      <main className="screen-stack">{mainContent}</main>

      <BottomNav activeScreen={activeScreen} onNavigate={actions.openScreen} />
    </div>
  );
}
