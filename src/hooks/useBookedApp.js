import { useEffect, useMemo, useState } from "react";
import { personaPresets } from "../data/personaPresets";
import {
  getPersonaScenario,
  sampleOpportunityPlanningContext,
  samplePlanningContext,
  sampleUser,
  sampleVisitHistory,
} from "../data/sampleUser";
import { houstonVenues } from "../data/houstonRestaurants";
import { seedTripRecords, tripDestinationTemplates } from "../data/trips";
import { sources } from "../data/sources";
import { feedbackMoods, plannerReferenceDate } from "../lib/appConfig";
import { appName, appTagline, calendarPlaceholderScheme } from "../lib/brand";
import { getBookingAdapter } from "../lib/bookingAdapters";
import { mockCalendarAdapter } from "../lib/calendarAdapter";
import {
  buildBookingEntry,
  generateWeeklyDiningPlan,
  getOccasionCandidates,
} from "../lib/diningPlanner";
import { resolveUserDiningPreferences } from "../lib/preferenceResolver";
import { mergeUiPreferences, toUiPreferences } from "../lib/uiPreferences";

function getPersonaPreset(personaId) {
  return personaPresets.find((preset) => preset.id === personaId) ?? personaPresets[1];
}

function normalizeDestination(destination) {
  return destination.trim().toLowerCase();
}

function getTripDestinationTemplate(destination) {
  const normalizedDestination = normalizeDestination(destination);

  return tripDestinationTemplates.find((template) => {
    const normalizedCity = normalizeDestination(template.city);
    return normalizedCity === normalizedDestination || normalizedCity.includes(normalizedDestination);
  });
}

function isSupportedTripDestination(destination) {
  return Boolean(getTripDestinationTemplate(destination));
}

function addDays(dateLabel, days) {
  const nextDate = new Date(`${dateLabel}T12:00:00Z`);
  nextDate.setUTCDate(nextDate.getUTCDate() + days);
  return nextDate.toISOString().slice(0, 10);
}

function getTripDateOptions(startDate, endDate) {
  if (!startDate || !endDate) {
    return [];
  }

  const results = [];
  let cursor = startDate;

  while (cursor <= endDate) {
    results.push(cursor);
    cursor = addDays(cursor, 1);
  }

  return results;
}

function mergePreferenceOverrides(baseOverride = {}, nextOverride = {}) {
  return {
    ...baseOverride,
    ...nextOverride,
    diningSchedule: {
      ...(baseOverride.diningSchedule ?? {}),
      ...(nextOverride.diningSchedule ?? {}),
      dinner: {
        ...(baseOverride.diningSchedule?.dinner ?? {}),
        ...(nextOverride.diningSchedule?.dinner ?? {}),
      },
      brunch: {
        ...(baseOverride.diningSchedule?.brunch ?? {}),
        ...(nextOverride.diningSchedule?.brunch ?? {}),
      },
    },
    preferredTimes: {
      ...(baseOverride.preferredTimes ?? {}),
      ...(nextOverride.preferredTimes ?? {}),
    },
    pricePreference: {
      ...(baseOverride.pricePreference ?? {}),
      ...(nextOverride.pricePreference ?? {}),
    },
  };
}

function buildTripScopedUserProfile(userProfile, preferenceOverrides = {}) {
  return {
    ...userProfile,
    baseOverrides: mergePreferenceOverrides(userProfile.baseOverrides, preferenceOverrides),
  };
}

function buildTripSeedFromDraft(draft, sequence = 0) {
  const template = getTripDestinationTemplate(draft.destination);
  if (!template || !draft.startDate || !draft.endDate) {
    return null;
  }

  const startMonthLabel = new Date(`${draft.startDate}T12:00:00Z`).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const slugBase = `${template.city}-${draft.startDate}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const trip = {
    id: `trip-${slugBase}${sequence ? `-${sequence}` : ""}`,
    label: `${template.city} ${startMonthLabel}`,
    city: template.city,
    timezone: template.timezone,
    startDate: draft.startDate,
    endDate: draft.endDate,
    primaryNeighborhoods: template.primaryNeighborhoods,
    partySize: template.defaultPartySize,
    notes: template.defaultNotes,
  };

  return {
    trip,
    planningContext: {
      id: trip.id,
      type: "trip",
      label: trip.label,
      city: trip.city,
      timezone: trip.timezone,
      startDate: trip.startDate,
      endDate: trip.endDate,
      tripId: trip.id,
      neighborhoodFocus: trip.primaryNeighborhoods,
      notes: trip.notes,
    },
    status: "upcoming",
    venues: template.venues,
    opportunities: template.opportunities.map((opportunity) => ({
      ...opportunity,
      id: `${trip.id}-${opportunity.id}`,
      startDate: trip.startDate,
      endDate: trip.endDate,
    })),
    preferenceOverrides: mergePreferenceOverrides(template.preferenceOverrides, {
      diningSchedule: {
        dinner: {
          cadence: draft.dinnerCadence,
          dates: draft.selectedDinnerDates,
          count:
            draft.dinnerCadence === "every_night"
              ? Math.max(1, getTripDateOptions(draft.startDate, draft.endDate).length - 1)
              : draft.dinnerCadence === "selected_dates"
                ? draft.selectedDinnerDates.length
                : 2,
        },
        brunch: {
          cadence: draft.brunchCadence,
          dates: draft.selectedBrunchDates,
          count:
            draft.brunchCadence === "skip"
              ? 0
              : draft.brunchCadence === "selected_dates"
                ? draft.selectedBrunchDates.length
                : 1,
        },
      },
    }),
    summary: `${appName} carries your current taste profile into ${template.city} with a trip-ready dining plan.`,
  };
}

function getDemoConfig() {
  if (typeof window === "undefined") {
    return {};
  }

  const params = new URLSearchParams(window.location.search);
  return {
    persona: params.get("persona"),
    screen: params.get("screen"),
    tripDestination: params.get("tripDestination"),
    tripStart: params.get("tripStart"),
    tripEnd: params.get("tripEnd"),
    booked: params.get("booked") === "1",
  };
}

function buildDemoDiningActions(plan) {
  const [first, second] = plan;
  const actions = [];

  if (first) {
    actions.push({
      ...first,
      status: "booked",
      bookedAt: plannerReferenceDate,
      selectedTime:
        first.occasionType === "dinner" ? "7:15 PM" : "11:00 AM",
      confirmationCode: `DM-${first.name.replace(/[^A-Z]/gi, "").slice(0, 4).toUpperCase()}-41`,
      externalReference: `${first.bookingPlatform.toUpperCase()}-${first.id.slice(-8)}`,
      bookingHandoffLabel: `${first.bookingPlatform} mock handoff`,
      bookingHandoffUrl: first.bookingUrl,
      platformStatus: "confirmed",
      platformReservationUrl: first.bookingUrl,
      reservationDate: plannerReferenceDate,
      partySize: 2,
      calendarStatus: "placeholder_ready",
      calendarPlaceholderUrl: `${calendarPlaceholderScheme}/${first.id}`,
    });
  }

  if (second) {
    actions.push({
      ...second,
      status: "booked",
      bookedAt: plannerReferenceDate,
      selectedTime:
        second.occasionType === "dinner" ? "7:30 PM" : "11:30 AM",
      confirmationCode: `DM-${second.name.replace(/[^A-Z]/gi, "").slice(0, 4).toUpperCase()}-52`,
      externalReference: `${second.bookingPlatform.toUpperCase()}-${second.id.slice(-8)}`,
      bookingHandoffLabel: `${second.bookingPlatform} mock handoff`,
      bookingHandoffUrl: second.bookingUrl,
      platformStatus: "confirmed",
      platformReservationUrl: second.bookingUrl,
      reservationDate: plannerReferenceDate,
      partySize: 2,
      calendarStatus: "not_started",
    });
  }

  return actions;
}

function buildPlan({
  userProfile,
  scenario,
  bookingHistory,
  planningContext,
  venues,
  opportunities = scenario.opportunities,
  referenceDate = plannerReferenceDate,
}) {
  return generateWeeklyDiningPlan({
    user: userProfile,
    personaPreset: getPersonaPreset(userProfile.selectedPersonaId),
    planningContext,
    venues,
    sources,
    visitHistory: bookingHistory,
    referenceDate,
    bookingPolicy: scenario.bookingPolicy,
    opportunities,
    alerts: scenario.alerts,
  }).recommendations;
}

function buildTripPlanMap({ tripSeeds, userProfile, scenario, bookingHistory }) {
  return Object.fromEntries(
    tripSeeds.map((seed) => {
      if (seed.status === "past" || !seed.venues.length) {
        return [seed.trip.id, []];
      }

      const scopedUser = buildTripScopedUserProfile(userProfile, seed.preferenceOverrides);
      const plan = buildPlan({
        userProfile: scopedUser,
        scenario,
        bookingHistory,
        planningContext: seed.planningContext,
        venues: seed.venues,
        opportunities: seed.opportunities,
        referenceDate: seed.trip.startDate ?? plannerReferenceDate,
      });

      return [seed.trip.id, plan];
    }),
  );
}

function buildTripActionList(plan, currentActions) {
  const actionIndex = new Map(currentActions.map((action) => [action.id, action]));
  const includedIds = new Set();
  const orderedActions = plan.map((recommendation) => {
    includedIds.add(recommendation.id);
    return actionIndex.get(recommendation.id) ?? recommendation;
  });
  const trailingActions = currentActions.filter((action) => !includedIds.has(action.id));
  return [...orderedActions, ...trailingActions];
}

function getPlanBundle({
  activeScreen,
  homePlan,
  opportunityPlan,
  selectedTripRecord,
  tripSummary,
}) {
  if (activeScreen === "trips" && selectedTripRecord) {
    return {
      plan: selectedTripRecord.detailActions,
      context: selectedTripRecord.planningContext,
      city: selectedTripRecord.trip.city,
      heroTitle:
        selectedTripRecord.status === "past"
          ? "Past trips, kept as good reference."
          : "Travel dining, carried with taste.",
      heroText: selectedTripRecord.summary,
    };
  }

  if (activeScreen === "trips") {
    return {
      plan: [],
      context: samplePlanningContext,
      city: "Trips",
      heroTitle: "Every trip, in one polished place.",
      heroText: tripSummary,
    };
  }

  if (activeScreen === "opportunities") {
    return {
      plan: opportunityPlan,
      context: sampleOpportunityPlanningContext,
      city: sampleOpportunityPlanningContext.city,
      heroTitle: "Good openings, booked before they disappear.",
      heroText:
        `${appName} surfaces timely dining moments when source signals and availability windows line up.`,
    };
  }

  return {
    plan: homePlan,
    context: samplePlanningContext,
    city: samplePlanningContext.city,
    heroTitle: appTagline,
    heroText:
      "Personal concierge recommendations for dinners and brunches, tuned to your preferences and designed to avoid repeats.",
  };
}

export function useBookedApp() {
  const demoConfig = getDemoConfig();
  const initialScenario = getPersonaScenario(demoConfig.persona ?? sampleUser.selectedPersonaId);
  const initialTripDraft = {
    destination: demoConfig.tripDestination ?? tripDestinationTemplates[0]?.city ?? "New York",
    startDate: demoConfig.tripStart ?? "2026-07-10",
    endDate: demoConfig.tripEnd ?? "2026-07-13",
    dinnerCadence: "concierge_suggested",
    brunchCadence: "weekend_mornings",
    selectedDinnerDates: [],
    selectedBrunchDates: [],
  };
  const demoTripSeed =
    demoConfig.screen === "trips" &&
    demoConfig.tripDestination &&
    demoConfig.tripStart &&
    demoConfig.tripEnd
      ? buildTripSeedFromDraft(initialTripDraft)
      : null;
  const initialTripSeeds = demoTripSeed ? [demoTripSeed, ...seedTripRecords] : seedTripRecords;
  const [activeScreen, setActiveScreen] = useState("home");
  const [activeFlow, setActiveFlow] = useState(null);
  const [planningContext] = useState(samplePlanningContext);
  const [userProfile, setUserProfile] = useState(initialScenario.user);
  const [history, setHistory] = useState(initialScenario.visitHistory ?? sampleVisitHistory);
  const [diningActions, setDiningActions] = useState([]);
  const [swapContext, setSwapContext] = useState(null);
  const [bookingContext, setBookingContext] = useState(null);
  const [reservationManagementContext, setReservationManagementContext] = useState(null);
  const [selectedBookingTime, setSelectedBookingTime] = useState(null);
  const [feedbackEntries, setFeedbackEntries] = useState(initialScenario.feedbackEntries);
  const [selectedFeedbackMood, setSelectedFeedbackMood] = useState(feedbackMoods[0]);
  const [tripDraft, setTripDraft] = useState(initialTripDraft);
  const [tripSeeds, setTripSeeds] = useState(initialTripSeeds);
  const [selectedTripId, setSelectedTripId] = useState(demoTripSeed?.trip.id ?? null);
  const [selectedReservationId, setSelectedReservationId] = useState(null);

  const personaPreset = useMemo(
    () => getPersonaPreset(userProfile.selectedPersonaId),
    [userProfile.selectedPersonaId],
  );
  const activeScenario = useMemo(
    () => getPersonaScenario(userProfile.selectedPersonaId),
    [userProfile.selectedPersonaId],
  );
  const homePreferences = useMemo(
    () =>
      resolveUserDiningPreferences({
        personaPreset,
        planningContext,
        user: userProfile,
      }),
    [personaPreset, planningContext, userProfile],
  );

  const [homePlan, setHomePlan] = useState(() =>
    buildPlan({
      userProfile: initialScenario.user,
      scenario: initialScenario,
      bookingHistory: initialScenario.visitHistory ?? sampleVisitHistory,
      planningContext: samplePlanningContext,
      venues: houstonVenues,
    }),
  );
  const [opportunityPlan, setOpportunityPlan] = useState(() =>
    buildPlan({
      userProfile: initialScenario.user,
      scenario: initialScenario,
      bookingHistory: initialScenario.visitHistory ?? sampleVisitHistory,
      planningContext: sampleOpportunityPlanningContext,
      venues: houstonVenues,
    }),
  );
  const [tripPlansById, setTripPlansById] = useState(() =>
    buildTripPlanMap({
      tripSeeds: initialTripSeeds,
      userProfile: initialScenario.user,
      scenario: initialScenario,
      bookingHistory: initialScenario.visitHistory ?? sampleVisitHistory,
    }),
  );

  const uiPreferences = useMemo(
    () => toUiPreferences(homePreferences, userProfile.selectedPersonaId),
    [homePreferences, userProfile.selectedPersonaId],
  );

  const tripRecords = useMemo(() => {
    return tripSeeds.map((seed) => {
      const scopedUser = buildTripScopedUserProfile(userProfile, seed.preferenceOverrides);
      const resolvedPreferences = resolveUserDiningPreferences({
        personaPreset,
        planningContext: seed.planningContext,
        user: scopedUser,
      });
      const liveTripActions = diningActions.filter(
        (action) => action.contextId === seed.planningContext.id,
      );
      const currentPlan = tripPlansById[seed.trip.id] ?? [];
      const detailActions =
        seed.status === "past"
          ? seed.pastDiningActions ?? []
          : buildTripActionList(currentPlan, liveTripActions);

      return {
        ...seed,
        currentPlan,
        detailActions,
        resolvedPreferences,
      };
    });
  }, [diningActions, personaPreset, tripPlansById, tripSeeds, userProfile]);

  const upcomingTrips = tripRecords.filter((trip) => trip.status === "upcoming");
  const pastTrips = tripRecords.filter((trip) => trip.status === "past");
  const selectedTripRecord =
    tripRecords.find((trip) => trip.trip.id === selectedTripId) ?? null;

  const tripSummary = `${upcomingTrips.length} upcoming trips and ${pastTrips.length} past trips, all kept within the same ${appName} flow.`;
  const planBundle = getPlanBundle({
    activeScreen,
    homePlan,
    opportunityPlan,
    selectedTripRecord,
    tripSummary,
  });

  const availabilitySummary = useMemo(() => {
    if (activeScreen === "trips" && !selectedTripRecord) {
      return `${upcomingTrips.length} upcoming • ${pastTrips.length} past`;
    }

    if (activeScreen === "trips" && selectedTripRecord) {
      return selectedTripRecord.detailActions.length
        ? selectedTripRecord.detailActions
            .slice(0, 2)
            .map((action) => action.availabilityWindow ?? action.selectedTime)
            .join(" • ")
        : "No dining actions staged";
    }

    return planBundle.plan.length
      ? planBundle.plan.map((plan) => plan.availabilityWindow).join(" • ")
      : "No active plan yet";
  }, [activeScreen, pastTrips.length, planBundle.plan, selectedTripRecord, upcomingTrips.length]);

  const plannerSummary =
    activeScreen === "trips" && selectedTripRecord
      ? `${personaPreset.label} preset • ${selectedTripRecord.trip.label}`
      : activeScreen === "trips"
        ? `${personaPreset.label} preset • Trips`
        : `${personaPreset.label} preset • ${planBundle.context.label}`;
  const sourcesById = useMemo(
    () => Object.fromEntries(sources.map((source) => [source.id, source])),
    [],
  );

  const refreshAllPlans = (
    nextUserProfile = userProfile,
    nextHistory = history,
    nextTripSeeds = tripSeeds,
  ) => {
    const nextScenario = getPersonaScenario(nextUserProfile.selectedPersonaId);
    const nextHomePlan = buildPlan({
      userProfile: nextUserProfile,
      scenario: nextScenario,
      bookingHistory: nextHistory,
      planningContext,
      venues: houstonVenues,
    });
    const nextOpportunityPlan = buildPlan({
      userProfile: nextUserProfile,
      scenario: nextScenario,
      bookingHistory: nextHistory,
      planningContext: sampleOpportunityPlanningContext,
      venues: houstonVenues,
    });
    const nextTripPlansById = buildTripPlanMap({
      tripSeeds: nextTripSeeds,
      userProfile: nextUserProfile,
      scenario: nextScenario,
      bookingHistory: nextHistory,
    });

    setHomePlan(nextHomePlan);
    setOpportunityPlan(nextOpportunityPlan);
    setTripPlansById(nextTripPlansById);

    if (swapContext) {
      const refreshedRecommendations = [
        ...nextHomePlan,
        ...nextOpportunityPlan,
        ...Object.values(nextTripPlansById).flat(),
      ];
      setSwapContext(
        refreshedRecommendations.find((plan) => plan.id === swapContext.id) ?? swapContext,
      );
    }
  };

  const openScreen = (screen) => {
    setActiveFlow(null);
    if (screen === "trips") {
      setSelectedTripId(null);
    }
    setActiveScreen(screen);
  };

  const openTrip = (tripId) => {
    setSelectedTripId(tripId);
    setActiveFlow(null);
    setActiveScreen("trips");
  };

  const closeTripDetail = () => {
    setSelectedTripId(null);
    openScreen("trips");
  };

  const findRecommendationById = (actionId) => {
    const allTripPlans = Object.values(tripPlansById).flat();
    const allPlans = [...homePlan, ...opportunityPlan, ...allTripPlans];
    const recommendation = allPlans.find((plan) => plan.id === actionId);

    if (!recommendation) {
      return null;
    }

    const matchingTrip = tripSeeds.find((seed) => seed.planningContext.id === recommendation.contextId);
    const isOpportunity = recommendation.contextId === sampleOpportunityPlanningContext.id;

    return {
      recommendation,
      planningContext: matchingTrip
        ? matchingTrip.planningContext
        : isOpportunity
          ? sampleOpportunityPlanningContext
          : planningContext,
      venues: matchingTrip ? matchingTrip.venues : houstonVenues,
      opportunities: matchingTrip ? matchingTrip.opportunities : activeScenario.opportunities,
      referenceDate: matchingTrip
        ? matchingTrip.trip.startDate ?? plannerReferenceDate
        : plannerReferenceDate,
      scopedUserProfile: matchingTrip
        ? buildTripScopedUserProfile(userProfile, matchingTrip.preferenceOverrides)
        : userProfile,
      tripSeed: matchingTrip,
    };
  };

  const startBookingFlow = (actionId) => {
    const match = findRecommendationById(actionId);
    if (!match) {
      return;
    }

    const adapter = getBookingAdapter(match.recommendation.bookingPlatform);
    const candidates = adapter.resolveAvailability(match.recommendation).slice(0, 4);

    setBookingContext({
      recommendation: match.recommendation,
      candidates,
      originScreen: activeScreen,
      awaitingConfirmation: false,
    });
    setSelectedBookingTime(null);
    setActiveFlow("bookingResolver");
  };

  const startReservationBookingFlow = (actionId) => {
    const reservation = diningActions.find((action) => action.id === actionId);
    if (!reservation || reservation.status === "booked") {
      return;
    }

    const adapter = getBookingAdapter(reservation.bookingPlatform);
    const candidates = adapter.resolveAvailability(reservation).slice(0, 4);

    setBookingContext({
      recommendation: reservation,
      candidates,
      originScreen: "upcoming",
      awaitingConfirmation: false,
    });
    setSelectedBookingTime(null);
    setActiveFlow("bookingResolver");
  };

  const skipRecommendation = (actionId) => {
    const match = findRecommendationById(actionId);
    if (!match) {
      return;
    }

    setDiningActions((current) => [
      { ...match.recommendation, status: "skipped" },
      ...current.filter((action) => action.id !== actionId),
    ]);
    refreshAllPlans(userProfile, history, tripSeeds);
  };

  const startSwapFlow = (actionId) => {
    const match = findRecommendationById(actionId);
    if (!match) {
      return;
    }

    setSwapContext(match.recommendation);
    openScreen("swap");
  };

  const confirmSwap = (actionId) => {
    if (!swapContext) {
      return;
    }

    const match = findRecommendationById(swapContext.id);
    if (!match) {
      return;
    }

    const replacement = getOccasionCandidates({
      user: match.scopedUserProfile,
      personaPreset,
      planningContext: match.planningContext,
      venues: match.venues,
      sources,
      visitHistory: history,
      referenceDate: match.referenceDate,
      bookingPolicy: activeScenario.bookingPolicy,
      opportunities: match.opportunities,
      alerts: activeScenario.alerts,
      occasionType: swapContext.occasionType,
      excludeActionIds: [
        swapContext.id,
        ...homePlan.map((plan) => plan.id),
        ...opportunityPlan.map((plan) => plan.id),
        ...Object.values(tripPlansById).flat().map((plan) => plan.id),
      ],
    }).find((candidate) => candidate.id === actionId);

    if (!replacement) {
      return;
    }

    if (swapContext.contextId === sampleOpportunityPlanningContext.id) {
      setOpportunityPlan((current) =>
        current.map((plan) => (plan.id === swapContext.id ? replacement : plan)),
      );
    } else if (match.tripSeed) {
      setTripPlansById((current) => ({
        ...current,
        [match.tripSeed.trip.id]: (current[match.tripSeed.trip.id] ?? []).map((plan) =>
          plan.id === swapContext.id ? replacement : plan,
        ),
      }));
    } else {
      setHomePlan((current) =>
        current.map((plan) => (plan.id === swapContext.id ? replacement : plan)),
      );
    }

    setSwapContext(replacement);
  };

  const selectBookingTime = (candidate) => {
    setSelectedBookingTime(candidate);
    setActiveFlow("bookingConfirmation");
  };

  const continueBookingPlatformHandoff = () => {
    setBookingContext((current) =>
      current
        ? {
            ...current,
            awaitingConfirmation: true,
          }
        : current,
    );
  };

  const confirmBooking = () => {
    if (!bookingContext || !selectedBookingTime) {
      return;
    }

    const adapter = getBookingAdapter(bookingContext.recommendation.bookingPlatform);
    const confirmation = adapter.confirmBooking(
      bookingContext.recommendation,
      selectedBookingTime,
    );

    const bookedAction = {
      ...bookingContext.recommendation,
      status: "booked",
      bookedAt: plannerReferenceDate,
      selectedTime: selectedBookingTime.timeLabel,
      confirmationCode: confirmation.confirmationCode,
      externalReference: confirmation.externalReference,
      bookingHandoffLabel: confirmation.handoffLabel,
      bookingHandoffUrl: confirmation.handoffUrl,
      bookingLink: bookingContext.recommendation.bookingUrl,
      platformStatus: "confirmed",
      platformReservationUrl: selectedBookingTime.handoffUrl,
      reservationDate: plannerReferenceDate,
      partySize: bookingContext.recommendation.partySize ?? 2,
      requiresCard: bookingContext.recommendation.requiresCard,
      cancellationDeadline: bookingContext.recommendation.cancellationDeadline,
      cancellationFee: bookingContext.recommendation.cancellationFee,
      calendarStatus: "not_started",
    };

    const nextHistory = [
      buildBookingEntry(bookingContext.recommendation, plannerReferenceDate, userProfile.id),
      ...history,
    ];

    setDiningActions((current) => [
      bookedAction,
      ...current.filter((action) => action.id !== bookedAction.id),
    ]);
    setHistory(nextHistory);
    setBookingContext(null);
    setSelectedBookingTime(null);
    setActiveFlow(null);
    refreshAllPlans(userProfile, nextHistory, tripSeeds);
    setActiveScreen("upcoming");
  };

  const exitBookingFlowToPlan = () => {
    const nextScreen = bookingContext?.originScreen ?? "home";
    setBookingContext(null);
    setSelectedBookingTime(null);
    setActiveFlow(null);
    setActiveScreen(nextScreen);
  };

  const backToAvailabilityResolver = () => {
    setActiveFlow("bookingResolver");
  };

  const startReservationManagement = (actionId, actionType) => {
    const reservation = diningActions.find((action) => action.id === actionId);
    if (!reservation || reservation.status !== "booked") {
      return;
    }

    const adapter = getBookingAdapter(reservation.bookingPlatform);
    const handoff = adapter.createReservationManagementHandoff(reservation, actionType);

    setReservationManagementContext({
      reservation,
      handoff,
      awaitingConfirmation: false,
      originScreen: "upcoming",
    });
    setActiveFlow("reservationManagement");
  };

  const continueReservationPlatformHandoff = () => {
    setReservationManagementContext((current) =>
      current
        ? {
            ...current,
            awaitingConfirmation: true,
          }
        : current,
    );
  };

  const confirmReservationManagementResult = (succeeded, updatedDetails = null) => {
    if (!reservationManagementContext) {
      return;
    }

    const { handoff, reservation } = reservationManagementContext;

    setDiningActions((currentActions) =>
      currentActions.map((action) => {
        if (action.id !== reservation.id) {
          return action;
        }

        if (!succeeded) {
          return {
            ...action,
            platformStatus: "needs_review",
            lastManagedAt: plannerReferenceDate,
            managementNote:
              "User returned from mocked platform handoff and reported the change did not succeed.",
          };
        }

        if (handoff.actionType === "cancel") {
          return {
            ...action,
            status: "cancelled",
            platformStatus: "cancelled",
            lastManagedAt: plannerReferenceDate,
            managementNote: `Cancelled through mocked ${handoff.platform} handoff.`,
          };
        }

        return {
          ...action,
          selectedTime:
            updatedDetails?.timeLabel ?? handoff.proposedChanges?.timeLabel ?? action.selectedTime,
          reservationDate:
            updatedDetails?.dateLabel ?? handoff.proposedChanges?.dateLabel ?? action.reservationDate,
          partySize:
            updatedDetails?.partySize ?? handoff.proposedChanges?.partySize ?? action.partySize,
          platformStatus: "modified",
          calendarStatus: "not_started",
          calendarPlaceholderUrl: undefined,
          lastManagedAt: plannerReferenceDate,
          managementNote: `Updated through mocked ${handoff.platform} handoff.`,
        };
      }),
    );

    setReservationManagementContext(null);
    setActiveFlow(null);
    setActiveScreen("upcoming");
  };

  const openReservationDetail = (actionId) => {
    setSelectedReservationId(actionId);
    setActiveScreen("reservationDetail");
    setActiveFlow(null);
  };

  const closeReservationDetail = () => {
    setSelectedReservationId(null);
    setActiveScreen("upcoming");
  };

  const refreshReservationDetails = (actionId) => {
    setDiningActions((currentActions) =>
      currentActions.map((action) =>
        action.id === actionId
          ? {
              ...action,
              lastManagedAt: plannerReferenceDate,
              managementNote:
                "Refreshed from mocked platform metadata. No external changes detected.",
            }
          : action,
      ),
    );
  };

  const exitReservationManagementFlow = () => {
    setReservationManagementContext(null);
    setActiveFlow(null);
    setActiveScreen("upcoming");
  };

  const addReservationToCalendar = (actionId) => {
    setDiningActions((currentActions) =>
      currentActions.map((action) => {
        if (action.id !== actionId) {
          return action;
        }

        const calendarPlaceholder = mockCalendarAdapter.createPlaceholder(action);

        return {
          ...action,
          calendarStatus: "placeholder_ready",
          calendarPlaceholderUrl: calendarPlaceholder.url,
        };
      }),
    );
  };

  const savePreferences = (nextUiPreferences) => {
    const nextSelectedPersonaId =
      nextUiPreferences.selectedPersonaId ?? userProfile.selectedPersonaId;
    const nextPersonaPreset = getPersonaPreset(nextSelectedPersonaId);
    const nextScenario = getPersonaScenario(nextSelectedPersonaId);
    const switchingPersona = nextSelectedPersonaId !== userProfile.selectedPersonaId;
    const baseUser = switchingPersona ? nextScenario.user : userProfile;

    const nextBaseOverrides = mergeUiPreferences(
      resolveUserDiningPreferences({
        personaPreset: nextPersonaPreset,
        planningContext,
        user: {
          ...baseUser,
          selectedPersonaId: nextSelectedPersonaId,
          baseOverrides: {},
        },
      }),
      nextUiPreferences,
    );

    const nextUserProfile = {
      ...baseUser,
      selectedPersonaId: nextSelectedPersonaId,
      baseOverrides: {
        ...baseUser.baseOverrides,
        ...nextBaseOverrides,
      },
    };
    const nextHistory = switchingPersona ? nextScenario.visitHistory : history;

    setUserProfile(nextUserProfile);
    setHistory(nextHistory);

    if (switchingPersona) {
      setDiningActions([]);
      setFeedbackEntries(nextScenario.feedbackEntries);
      setSelectedFeedbackMood(feedbackMoods[0]);
    }

    refreshAllPlans(nextUserProfile, nextHistory, tripSeeds);
    openScreen("home");
  };

  const toggleSourcePreference = (sourceId) => {
    const nextUserProfile = {
      ...userProfile,
      dineWithSources: userProfile.dineWithSources.includes(sourceId)
        ? userProfile.dineWithSources.filter((id) => id !== sourceId)
        : [...userProfile.dineWithSources, sourceId],
    };

    setUserProfile(nextUserProfile);
    refreshAllPlans(nextUserProfile, history, tripSeeds);
  };

  const updateTripDraft = (field, value) => {
    setTripDraft((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const createTrip = () => {
    const nextTripSeed = buildTripSeedFromDraft(tripDraft, tripSeeds.length + 1);
    if (!nextTripSeed) {
      return;
    }

    const nextTripSeeds = [nextTripSeed, ...tripSeeds];
    setTripSeeds(nextTripSeeds);
    setSelectedTripId(nextTripSeed.trip.id);
    setTripPlansById((current) => ({
      ...current,
      [nextTripSeed.trip.id]: buildTripPlanMap({
        tripSeeds: [nextTripSeed],
        userProfile,
        scenario: activeScenario,
        bookingHistory: history,
      })[nextTripSeed.trip.id],
    }));
    setActiveFlow(null);
    setActiveScreen("trips");
  };

  const submitFeedback = (notes) => {
    setFeedbackEntries((current) => [
      {
        mood: selectedFeedbackMood,
        notes: notes.trim() || "No written notes provided.",
        timestamp: "Just now",
      },
      ...current,
    ]);
  };

  const swapOptions = swapContext
    ? (() => {
        const match = findRecommendationById(swapContext.id);
        if (!match) {
          return [];
        }

        return getOccasionCandidates({
          user: match.scopedUserProfile,
          personaPreset,
          planningContext: match.planningContext,
          venues: match.venues,
          sources,
          visitHistory: history,
          referenceDate: match.referenceDate,
          bookingPolicy: activeScenario.bookingPolicy,
          opportunities: match.opportunities,
          alerts: activeScenario.alerts,
          occasionType: swapContext.occasionType,
          excludeActionIds: [
            swapContext.id,
            ...homePlan.map((plan) => plan.id),
            ...opportunityPlan.map((plan) => plan.id),
            ...Object.values(tripPlansById).flat().map((plan) => plan.id),
          ],
        }).slice(0, 3);
      })()
    : [];

  useEffect(() => {
    if (
      demoConfig.screen &&
      ["home", "opportunities", "swap", "upcoming", "preferences", "feedback", "trips", "sources"].includes(demoConfig.screen)
    ) {
      setActiveScreen(demoConfig.screen);
    }

    if (demoConfig.booked) {
      const demoPlanSource =
        demoConfig.screen === "trips"
          ? tripPlansById[initialTripSeeds[0].trip.id] ?? []
          : buildPlan({
              userProfile: initialScenario.user,
              scenario: initialScenario,
              bookingHistory: initialScenario.visitHistory ?? sampleVisitHistory,
              planningContext: samplePlanningContext,
              venues: houstonVenues,
            });
      setDiningActions(buildDemoDiningActions(demoPlanSource));
    }

    if (demoConfig.screen === "swap") {
      const demoHomePlan = buildPlan({
        userProfile: initialScenario.user,
        scenario: initialScenario,
        bookingHistory: initialScenario.visitHistory ?? sampleVisitHistory,
        planningContext: samplePlanningContext,
        venues: houstonVenues,
      });
      setSwapContext(demoHomePlan[0] ?? null);
    }
  }, []);

  const selectedReservation =
    diningActions.find((action) => action.id === selectedReservationId) ?? null;

  return {
    activeFlow,
    activeScreen,
    availabilitySummary,
    bookingContext,
    bookingLabel: activeScenario.uiProfile.bookingLabel,
    currentPlan: planBundle.plan,
    diningActions,
    feedbackEntries,
    heroCity: planBundle.city,
    heroTitle: planBundle.heroTitle,
    heroText: planBundle.heroText,
    modeLabel: activeScenario.uiProfile.modeLabel,
    opportunities: activeScenario.opportunities,
    opportunityPlan,
    opportunityTone: activeScenario.uiProfile.opportunityTone,
    pastTrips,
    personaPreset,
    personaSummary: activeScenario.uiProfile.summary,
    plannerSummary,
    planningContext: planBundle.context,
    reservationManagementContext,
    selectedBookingTime,
    selectedFeedbackMood,
    selectedReservation,
    selectedReservationId,
    selectedSourceIds: userProfile.dineWithSources,
    selectedTripId,
    selectedTripRecord,
    sourcesById,
    swapContext,
    swapOptions,
    tripDraft,
    tripDateOptions: getTripDateOptions(tripDraft.startDate, tripDraft.endDate),
    tripDestinationOptions: tripDestinationTemplates.map((template) => template.city),
    tripSummary,
    tripSupported: isSupportedTripDestination(tripDraft.destination),
    trips: tripRecords,
    uiPreferences,
    upcomingTrips,
    userProfile,
    actions: {
      addReservationToCalendar,
      backToAvailabilityResolver,
      closeTripDetail,
      closeReservationDetail,
      confirmBooking,
      confirmReservationManagementResult,
      confirmSwap,
      continueReservationPlatformHandoff,
      continueBookingPlatformHandoff,
      createTrip,
      exitBookingFlowToPlan,
      exitReservationManagementFlow,
      openScreen,
      openTrip,
      openReservationDetail,
      refreshPlan: () => refreshAllPlans(userProfile, history, tripSeeds),
      refreshReservationDetails,
      savePreferences,
      selectBookingTime,
      setSelectedFeedbackMood,
      startBookingFlow,
      startReservationBookingFlow,
      startReservationManagement,
      startSwapFlow,
      skipRecommendation,
      submitFeedback,
      toggleSourcePreference,
      updateTripDraft,
    },
  };
}
