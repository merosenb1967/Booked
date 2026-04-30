import { resolveUserDiningPreferences } from "./preferenceResolver";
import type {
  Alert,
  BookingPolicy,
  DiningSlot,
  OccasionCandidateInput,
  OccasionType,
  PlannerInput,
  PlannerReason,
  PlannerRecommendation,
  Source,
  User,
  Venue,
  VisitHistory,
  WeeklyDiningPlan,
} from "./plannerTypes";

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const RESTAURANT_COOLDOWN_DAYS = 90;
const RECENT_CUISINE_BOOKINGS = 3;
const DAY_NAMES = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

function normalizeValue(value: string): string {
  return value.trim().toLowerCase();
}

function toDateValue(dateLabel: string): number {
  return new Date(`${dateLabel}T12:00:00Z`).getTime();
}

function formatDateLabel(dateLabel: string): string {
  return new Date(`${dateLabel}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function getDayName(dateLabel: string): string {
  return DAY_NAMES[new Date(`${dateLabel}T12:00:00Z`).getUTCDay()];
}

function addDays(dateLabel: string, days: number): string {
  const nextDate = new Date(`${dateLabel}T12:00:00Z`);
  nextDate.setUTCDate(nextDate.getUTCDate() + days);
  return nextDate.toISOString().slice(0, 10);
}

function getDateRange(startDate: string, days: number): string[] {
  return Array.from({ length: days }, (_, index) => addDays(startDate, index));
}

function getTripNightRange(startDate: string, endDate: string): string[] {
  const results: string[] = [];
  let cursor = startDate;

  while (toDateValue(cursor) < toDateValue(endDate)) {
    results.push(cursor);
    cursor = addDays(cursor, 1);
  }

  return results;
}

function isDateWithinRange(dateLabel: string, startDate?: string, endDate?: string): boolean {
  const dateValue = toDateValue(dateLabel);
  const startValue = startDate ? toDateValue(startDate) : Number.NEGATIVE_INFINITY;
  const endValue = endDate ? toDateValue(endDate) : Number.POSITIVE_INFINITY;
  return dateValue >= startValue && dateValue <= endValue;
}

function sortVisitsDescending(history: VisitHistory[]): VisitHistory[] {
  return [...history].sort((left, right) => toDateValue(right.bookedAt) - toDateValue(left.bookedAt));
}

function wasVisitedWithinDays(
  venueId: string,
  history: VisitHistory[],
  referenceDate: string,
  days: number,
): boolean {
  const referenceValue = toDateValue(referenceDate);
  const cutoffValue = referenceValue - (days * DAY_IN_MS);

  return history.some((visit) => {
    if (visit.venueId !== venueId) {
      return false;
    }

    const bookedAtValue = toDateValue(visit.bookedAt);
    return bookedAtValue >= cutoffValue && bookedAtValue <= referenceValue;
  });
}

function getRecentCuisineSet(history: VisitHistory[]): Set<string> {
  return new Set(
    sortVisitsDescending(history)
      .slice(0, RECENT_CUISINE_BOOKINGS)
      .map((visit) => normalizeValue(visit.cuisine)),
  );
}

function timeToMinutes(label: string): number {
  const [time, period] = label.split(" ");
  let [hours, minutes] = time.split(":").map(Number);

  if (period === "PM" && hours !== 12) {
    hours += 12;
  }

  if (period === "AM" && hours === 12) {
    hours = 0;
  }

  return (hours * 60) + minutes;
}

function extractWindowStart(windowLabel: string): string {
  const explicitStartMatch = windowLabel.match(/(\d{1,2}:\d{2}\s?(?:AM|PM))/i);
  if (explicitStartMatch) {
    return explicitStartMatch[1].replace(/\s+/g, " ").toUpperCase();
  }

  const rangeMatch = windowLabel.match(/(\d{1,2}:\d{2})\s*-\s*\d{1,2}:\d{2}\s*(AM|PM)/i);
  if (rangeMatch) {
    return `${rangeMatch[1]} ${rangeMatch[2].toUpperCase()}`;
  }

  return "12:00 PM";
}

function extractTimeWindowStart(timeWindow: string): string {
  const match = timeWindow.match(/(\d{1,2}:\d{2}\s?(?:AM|PM))/i);
  return match ? match[1].replace(/\s+/g, " ").toUpperCase() : "7:00 PM";
}

function getAvailabilityWindow(venue: Venue, occasionType: OccasionType): string {
  return venue.availabilityByOccasion[occasionType]?.[0] ?? "Window unavailable";
}

function getPreferredTime(
  preferences: ReturnType<typeof resolveUserDiningPreferences>,
  occasionType: OccasionType,
  slot?: DiningSlot,
): string {
  return slot?.preferredTime ?? preferences.preferredTimes[occasionType];
}

function getCuisineWeight(
  venueCuisine: string,
  preferences: ReturnType<typeof resolveUserDiningPreferences>,
): number {
  const normalizedCuisine = normalizeValue(venueCuisine);

  return preferences.cuisinePreferences.reduce((highestWeight, preference) => {
    const normalizedPreference = normalizeValue(preference.cuisine);
    const isMatch =
      normalizedCuisine === normalizedPreference ||
      normalizedCuisine.includes(normalizedPreference) ||
      normalizedPreference.includes(normalizedCuisine);

    return isMatch ? Math.max(highestWeight, preference.weight) : highestWeight;
  }, 0.12);
}

function getNeighborhoodWeight(
  neighborhood: string,
  preferences: ReturnType<typeof resolveUserDiningPreferences>,
  planningNeighborhoods: string[],
): number {
  const normalizedNeighborhood = normalizeValue(neighborhood);
  const preferenceWeight = preferences.geographyPreferences.reduce((highestWeight, preference) => {
    return normalizeValue(preference.neighborhood) === normalizedNeighborhood
      ? Math.max(highestWeight, preference.weight)
      : highestWeight;
  }, 0.08);

  const contextWeight = planningNeighborhoods.some(
    (focusedNeighborhood) => normalizeValue(focusedNeighborhood) === normalizedNeighborhood,
  )
    ? 0.1
    : 0;

  return Math.min(1, preferenceWeight + contextWeight);
}

function getPriceAlignmentScore(
  venue: Venue,
  preferences: ReturnType<typeof resolveUserDiningPreferences>,
): number {
  const priceDelta = Math.abs(venue.priceTier - preferences.pricePreference.targetTier);
  const denominator = Math.max(preferences.pricePreference.flexibility + 1, 1);
  return Math.max(0, 1 - (priceDelta / denominator));
}

function getBookingPolicyScore(venue: Venue, bookingPolicy?: BookingPolicy): number {
  if (!bookingPolicy) {
    return 0.5;
  }

  return bookingPolicy.preferredPlatforms.includes(venue.bookingPlatform) ? 1 : 0.28;
}

function getTimeAlignmentScore(
  venue: Venue,
  preferences: ReturnType<typeof resolveUserDiningPreferences>,
  occasionType: OccasionType,
  slot?: DiningSlot,
): number {
  const preferredMinutes = timeToMinutes(getPreferredTime(preferences, occasionType, slot));
  const availabilityMinutes = timeToMinutes(extractWindowStart(getAvailabilityWindow(venue, occasionType)));
  const timeGap = Math.abs(preferredMinutes - availabilityMinutes);
  return Math.max(0, 1 - (timeGap / 120));
}

function buildDiningSlots(
  preferences: ReturnType<typeof resolveUserDiningPreferences>,
  planningContext: PlannerInput["planningContext"],
  referenceDate: string,
): DiningSlot[] {
  const slots: DiningSlot[] = [];
  const { dinner, brunch } = preferences.diningSchedule;

  const createSlot = (occasionType: OccasionType, scheduledDate: string, index: number, preferredTimeWindow: string) => {
    slots.push({
      id: `${occasionType}-${scheduledDate}-${index}`,
      occasionType,
      scheduledDate,
      scheduledLabel: formatDateLabel(scheduledDate),
      preferredTime: extractTimeWindowStart(preferredTimeWindow),
      preferredTimeWindow,
    });
  };

  if (planningContext.type === "trip" && planningContext.startDate && planningContext.endDate) {
    const tripDates = getTripNightRange(planningContext.startDate, planningContext.endDate);
    const nightDates = tripDates.slice(0, Math.max(0, tripDates.length - 1));
    let dinnerDates: string[] = [];

    if (dinner.cadence === "every_night") {
      dinnerDates = nightDates;
    } else if (dinner.cadence === "selected_dates") {
      dinnerDates = dinner.dates;
    } else {
      dinnerDates = nightDates.filter((_, index) => index === 0 || index === nightDates.length - 1);
    }

    dinnerDates.slice(0, Math.max(0, dinner.count || dinnerDates.length)).forEach((date, index) => {
      createSlot("dinner", date, index, dinner.preferredTimeWindow);
    });

    let brunchDates: string[] = [];
    if (brunch.cadence === "weekend_mornings") {
      brunchDates = tripDates.filter((date) => {
        const day = getDayName(date);
        return day === "saturday" || day === "sunday";
      });
    } else if (brunch.cadence === "selected_dates") {
      brunchDates = brunch.dates;
    } else if (brunch.cadence === "skip") {
      brunchDates = [];
    }

    brunchDates.slice(0, Math.max(0, brunch.count || brunchDates.length)).forEach((date, index) => {
      createSlot("brunch", date, index, brunch.preferredTimeWindow);
    });

    return slots;
  }

  const dinnerDates = getDateRange(referenceDate, 7).filter((date) => {
    return dinner.daysOfWeek.includes(getDayName(date));
  });
  dinnerDates.slice(0, dinner.count).forEach((date, index) => {
    createSlot("dinner", date, index, dinner.preferredTimeWindow);
  });

  const brunchDates = getDateRange(referenceDate, 31).filter((date) => {
    return brunch.daysOfWeek.includes(getDayName(date));
  });
  brunchDates.slice(0, brunch.count).forEach((date, index) => {
    createSlot("brunch", date, index, brunch.preferredTimeWindow);
  });

  return slots;
}

function toConfidence(totalScore: number): number {
  const clampedScore = Math.max(0, Math.min(totalScore, 100));
  return Math.round(55 + (clampedScore * 0.4));
}

function getDiscoveryBlendScore(
  venue: Venue,
  preferences: ReturnType<typeof resolveUserDiningPreferences>,
): number {
  return (venue.noveltyScore * preferences.noveltyWeight) + (venue.ratingScore * preferences.ratingWeight);
}

function formatPriceTier(priceTier: number): string {
  return "$".repeat(priceTier);
}

function resolveExecutionMode(venue: Venue, bookingPolicy?: BookingPolicy) {
  const allowedModes = bookingPolicy?.allowedExecutionModes ?? venue.executionModes;
  const availableModes = venue.executionModes.filter((mode) => allowedModes.includes(mode));

  if (availableModes.includes("assisted_booking")) {
    return "assisted_booking";
  }

  if (availableModes.includes("booking_link")) {
    return "booking_link";
  }

  return availableModes[0] ?? venue.executionModes[0];
}

function getCancellationDeadline(venue: Venue): string | undefined {
  if (venue.cancellationDeadline) {
    return venue.cancellationDeadline;
  }

  if (venue.priceTier >= 4 || venue.bookingPlatform === "Tock") {
    return "24 hours before reservation";
  }

  if (venue.bookingPlatform === "Resy" || venue.bookingPlatform === "OpenTable") {
    return "By 5:00 PM the day before";
  }

  return undefined;
}

function getCancellationFee(venue: Venue): string | undefined {
  if (venue.cancellationFee) {
    return venue.cancellationFee;
  }

  return venue.priceTier >= 4 ? "$50 per guest late-cancel risk" : undefined;
}

function buildSourceIndex(sources: Source[]) {
  return new Map(sources.map((source) => [source.id, source]));
}

function getSourceScore(venue: Venue, user: User, sourceIndex: Map<string, Source>): number {
  if (!venue.sourceMentions.length) {
    return 0;
  }

  const total = venue.sourceMentions.reduce((score, mention) => {
    const source = sourceIndex.get(mention.sourceId);
    const credibility = source?.credibility ?? 0.65;
    const dineWithBoost =
      source?.dineWithSupported &&
      mention.featureType === "dine_with" &&
      user.dineWithSources.includes(mention.sourceId)
        ? 0.14
        : 0;

    return score + (mention.relevance * credibility) + dineWithBoost;
  }, 0);

  return total / venue.sourceMentions.length;
}

function getDineWithSummary(venue: Venue, user: User, sourceIndex: Map<string, Source>): string | undefined {
  const dineWithMention = venue.sourceMentions.find((mention) => {
    const source = sourceIndex.get(mention.sourceId);
    return source?.dineWithSupported && user.dineWithSources.includes(mention.sourceId);
  });

  if (!dineWithMention) {
    return undefined;
  }

  const source = sourceIndex.get(dineWithMention.sourceId);
  return source ? `${source.publisher} supports this as a Dine With-style pick.` : undefined;
}

function getOpportunityForVenue(
  venueId: string,
  contextType: PlannerInput["planningContext"]["type"],
  opportunities: PlannerInput["opportunities"],
  referenceDate: string,
) {
  return (opportunities ?? []).find((opportunity) => {
    if (opportunity.venueId !== venueId || opportunity.contextType !== contextType) {
      return false;
    }

    const startValue = toDateValue(opportunity.startDate);
    const endValue = toDateValue(opportunity.endDate);
    const referenceValue = toDateValue(referenceDate);
    return referenceValue >= startValue && referenceValue <= endValue;
  });
}

function getAlertBoost(venueId: string, alerts: Alert[] | undefined): number {
  const matchingAlert = (alerts ?? []).find(
    (alert) => alert.venueId === venueId && alert.status === "active",
  );
  return matchingAlert ? 0.22 : 0;
}

function buildWhyPicked(reasons: PlannerReason[]): string {
  const topReasons = reasons
    .filter((reason) => reason.contribution > 0)
    .sort((left, right) => right.contribution - left.contribution)
    .slice(0, 3)
    .map((reason) => reason.label);

  if (!topReasons.length) {
    return "Chosen as the strongest overall match across taste, timing, and overall fit.";
  }

  if (topReasons.length === 1) {
    return `Chosen for ${topReasons[0]}.`;
  }

  if (topReasons.length === 2) {
    return `Chosen for ${topReasons[0]} and ${topReasons[1]}.`;
  }

  return `Chosen for ${topReasons[0]}, ${topReasons[1]}, and ${topReasons[2]}.`;
}

function createRecommendation({
  venue,
  occasionType,
  totalScore,
  reasons,
  contextId,
  preferences,
  executionMode,
  dineWithSummary,
  opportunitySummary,
  slot,
}: {
  venue: Venue;
  occasionType: OccasionType;
  totalScore: number;
  reasons: PlannerReason[];
  contextId: string;
  preferences: ReturnType<typeof resolveUserDiningPreferences>;
  executionMode: Venue["executionModes"][number];
  dineWithSummary?: string;
  opportunitySummary?: string;
  slot?: DiningSlot;
}): PlannerRecommendation {
  const whyPicked = buildWhyPicked(reasons);

  return {
    id: `${contextId}-${venue.id}-${slot?.id ?? occasionType}`,
    actionType: "dining",
    title: venue.name,
    venueId: venue.id,
    executionMode,
    status: "suggested",
    contextId,
    name: venue.name,
    meal: occasionType === "dinner" ? "Dinner" : "Brunch",
    occasionType,
    scheduledDate: slot?.scheduledDate ?? "",
    scheduledLabel: slot?.scheduledLabel ?? "",
    preferredTimeWindow:
      slot?.preferredTimeWindow ??
      `${getPreferredTime(preferences, occasionType)} window`,
    cuisine: venue.cuisine,
    neighborhood: venue.neighborhood,
    priceTier: venue.priceTier,
    bookingPlatform: venue.bookingPlatform,
    bookingUrl: venue.bookingUrl,
    requiresCard: venue.requiresCard ?? venue.priceTier >= 4,
    cancellationDeadline: getCancellationDeadline(venue),
    cancellationFee: getCancellationFee(venue),
    preferredTime: getPreferredTime(preferences, occasionType, slot),
    availabilityWindow: getAvailabilityWindow(venue, occasionType),
    confidence: toConfidence(totalScore),
    score: Math.round(totalScore),
    noveltyScore: venue.noveltyScore,
    ratingScore: venue.ratingScore,
    whyPicked,
    rationale: whyPicked,
    reasonBreakdown: reasons.sort((left, right) => right.contribution - left.contribution),
    sourceMentions: venue.sourceMentions,
    dineWithSummary,
    opportunitySummary,
  };
}

function scoreVenueCandidate(
  venue: Venue,
  input: OccasionCandidateInput,
): PlannerRecommendation | null {
  const {
    user,
    personaPreset,
    planningContext,
    sources,
    visitHistory,
    referenceDate,
    bookingPolicy,
    opportunities,
    alerts,
    occasionType,
    slot,
  } = input;

  const preferences = resolveUserDiningPreferences({
    personaPreset,
    planningContext,
    user,
  });

  if (!venue.occasionTypes.includes(occasionType)) {
    return null;
  }

  if (!isDateWithinRange(referenceDate, planningContext.startDate, planningContext.endDate)) {
    return null;
  }

  if (venue.city !== planningContext.city && planningContext.type !== "trip") {
    return null;
  }

  if (planningContext.type === "trip" && venue.city !== planningContext.city) {
    return null;
  }

  if (wasVisitedWithinDays(venue.id, visitHistory, referenceDate, RESTAURANT_COOLDOWN_DAYS)) {
    return null;
  }

  const recentCuisineSet = getRecentCuisineSet(visitHistory);
  const normalizedCuisine = normalizeValue(venue.cuisine);
  const cuisineRecentlyVisited = recentCuisineSet.has(normalizedCuisine);

  if (cuisineRecentlyVisited && !preferences.allowCuisineRepeatOverride) {
    return null;
  }

  const sourceIndex = buildSourceIndex(sources);
  const opportunity = getOpportunityForVenue(
    venue.id,
    planningContext.type,
    opportunities,
    referenceDate,
  );
  const executionMode = resolveExecutionMode(venue, bookingPolicy);

  if (!executionMode) {
    return null;
  }

  const cuisineContribution = getCuisineWeight(venue.cuisine, preferences) * 26;
  const neighborhoodContribution =
    getNeighborhoodWeight(
      venue.neighborhood,
      preferences,
      planningContext.neighborhoodFocus ?? [],
    ) * 18;
  const priceContribution = getPriceAlignmentScore(venue, preferences) * 14;
  const bookingPolicyContribution = getBookingPolicyScore(venue, bookingPolicy) * 8;
  const discoveryBlendContribution = getDiscoveryBlendScore(venue, preferences) * 16;
  const timeContribution = getTimeAlignmentScore(venue, preferences, occasionType, slot) * 10;
  const sourceContribution = getSourceScore(venue, user, sourceIndex) * 12;
  const opportunityContribution = (opportunity?.boost ?? 0) * 10;
  const alertContribution = getAlertBoost(venue.id, alerts) * 6;
  const baseContribution = venue.baseAffinity * 20;
  const repeatPenalty = cuisineRecentlyVisited && preferences.allowCuisineRepeatOverride ? 8 : 0;

  const totalScore =
    cuisineContribution +
    neighborhoodContribution +
    priceContribution +
    bookingPolicyContribution +
    discoveryBlendContribution +
    timeContribution +
    sourceContribution +
    opportunityContribution +
    alertContribution +
    baseContribution -
    repeatPenalty;

  const reasons: PlannerReason[] = [
    { label: `your ${venue.cuisine} preference`, contribution: cuisineContribution },
    {
      label: `a strong ${venue.neighborhood} location fit`,
      contribution: neighborhoodContribution,
    },
    {
      label: `a ${formatPriceTier(venue.priceTier)} price point near your target`,
      contribution: priceContribution,
    },
    {
      label: "a booking style aligned with your comfort level",
      contribution: bookingPolicyContribution,
    },
    {
      label:
        preferences.discoveryPreference >= 55
          ? "a smart balance of discovery and quality"
          : "its strong track record and dependable quality",
      contribution: discoveryBlendContribution,
    },
    {
      label: `availability close to ${getPreferredTime(preferences, occasionType, slot)}`,
      contribution: timeContribution,
    },
    { label: "support from trusted Dine With sources", contribution: sourceContribution },
    { label: "a timely planning opportunity", contribution: opportunityContribution },
    { label: "an active watch signal", contribution: alertContribution },
  ];

  if (repeatPenalty > 0) {
    reasons.push({
      label: "an override on recent cuisine repetition",
      contribution: -repeatPenalty,
    });
  }

  return createRecommendation({
    venue,
    occasionType,
    totalScore,
    reasons,
    contextId: planningContext.id,
    preferences,
    executionMode,
    dineWithSummary: getDineWithSummary(venue, user, sourceIndex),
    opportunitySummary: opportunity?.summary,
    slot,
  });
}

export function getOccasionCandidates(input: OccasionCandidateInput): PlannerRecommendation[] {
  const { venues, excludeActionIds = [] } = input;

  return venues
    .map((venue) => scoreVenueCandidate(venue, input))
    .filter((candidate): candidate is PlannerRecommendation => candidate !== null)
    .filter((candidate) => !excludeActionIds.includes(candidate.id))
    .sort((left, right) => right.score - left.score);
}

export function generateWeeklyDiningPlan(input: PlannerInput): WeeklyDiningPlan {
  const preferences = resolveUserDiningPreferences({
    personaPreset: input.personaPreset,
    planningContext: input.planningContext,
    user: input.user,
  });

  const recommendations: PlannerRecommendation[] = [];
  const excludedActionIds: string[] = [];
  const slots = buildDiningSlots(preferences, input.planningContext, input.referenceDate);

  slots.forEach((slot) => {
    const candidate = getOccasionCandidates({
      ...input,
      occasionType: slot.occasionType,
      slot,
      excludeActionIds: excludedActionIds,
    })[0];

    if (candidate) {
      recommendations.push(candidate);
      excludedActionIds.push(candidate.id);
    }
  });

  return {
    weekOf: input.referenceDate,
    generatedAt: input.referenceDate,
    contextId: input.planningContext.id,
    recommendations,
  };
}

export function buildBookingEntry(
  recommendation: PlannerRecommendation,
  bookedAt: string,
  userId = "user",
): VisitHistory {
  return {
    id: `visit-${recommendation.venueId}-${bookedAt.replaceAll("-", "")}`,
    userId,
    actionId: recommendation.id,
    venueId: recommendation.venueId,
    venueName: recommendation.name,
    cuisine: recommendation.cuisine,
    neighborhood: recommendation.neighborhood,
    priceTier: recommendation.priceTier,
    occasionType: recommendation.occasionType,
    bookedAt,
    contextId: recommendation.contextId,
  };
}
