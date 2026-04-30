export type OccasionType = "dinner" | "brunch";
export type ScheduleDayOfWeek =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";
export type MealScheduleCadence =
  | "weekly"
  | "monthly"
  | "every_night"
  | "selected_dates"
  | "concierge_suggested"
  | "weekend_mornings"
  | "skip";

export type PriceTier = 1 | 2 | 3 | 4;

export type BookingPlatform = "OpenTable" | "Resy" | "Tock" | "Direct";

export type AvailabilityConfidence = "High" | "Medium" | "Low";

export type ExecutionMode =
  | "calendar_only"
  | "booking_link"
  | "assisted_booking"
  | "auto_book"
  | "watch_and_alert";

export type PersonaId = "casual" | "foodie" | "vip";

export type PlanningContextType = "home_recurring" | "home_opportunity" | "trip";

export type SourceType =
  | "editorial"
  | "guide"
  | "critic"
  | "local_editorial"
  | "friend"
  | "concierge_note";

export type SourceFeatureType =
  | "dine_with"
  | "roundup"
  | "critic_pick"
  | "local_tip"
  | "concierge_note";

export interface Source {
  id: string;
  name: string;
  publisher: string;
  region: string;
  type: SourceType;
  credibility: number;
  dineWithSupported: boolean;
}

export interface VenueSourceMention {
  sourceId: string;
  note: string;
  sentiment: "positive" | "neutral" | "mixed";
  relevance: number;
  featureType?: SourceFeatureType;
  headline?: string;
}

export interface PlanningContext {
  id: string;
  type: PlanningContextType;
  label: string;
  city: string;
  timezone: string;
  startDate?: string;
  endDate?: string;
  tripId?: string;
  opportunityId?: string;
  neighborhoodFocus?: string[];
  notes?: string;
}

export interface Trip {
  id: string;
  label: string;
  city: string;
  timezone: string;
  startDate: string;
  endDate: string;
  primaryNeighborhoods: string[];
  partySize: number;
  notes?: string;
}

export interface WeightedCuisinePreference {
  cuisine: string;
  weight: number;
}

export interface WeightedGeographyPreference {
  neighborhood: string;
  weight: number;
}

export interface PricePreference {
  targetTier: PriceTier;
  flexibility: number;
}

export interface MealSchedule {
  cadence: MealScheduleCadence;
  daysOfWeek: ScheduleDayOfWeek[];
  dates: string[];
  count: number;
  preferredTimeWindow: string;
}

export interface DiningSchedule {
  dinner: MealSchedule;
  brunch: MealSchedule;
}

export interface BasePreferences {
  preferredTimes: Record<OccasionType, string>;
  occasionTypes: OccasionType[];
  diningSchedule: DiningSchedule;
  cuisinePreferences: WeightedCuisinePreference[];
  geographyPreferences: WeightedGeographyPreference[];
  pricePreference: PricePreference;
  allowCuisineRepeatOverride: boolean;
  discoveryPreference: number;
}

export interface PreferenceOverrides {
  preferredTimes?: Partial<Record<OccasionType, string>>;
  occasionTypes?: OccasionType[];
  diningSchedule?: Partial<Record<OccasionType, Partial<MealSchedule>>>;
  cuisinePreferences?: WeightedCuisinePreference[];
  geographyPreferences?: WeightedGeographyPreference[];
  pricePreference?: Partial<PricePreference>;
  allowCuisineRepeatOverride?: boolean;
  discoveryPreference?: number;
}

export interface ContextPreferenceOverride {
  contextType: PlanningContextType;
  overrides: PreferenceOverrides;
}

export interface PersonaPreset {
  id: PersonaId;
  label: string;
  description: string;
  basePreferences: BasePreferences;
  contextOverrides: ContextPreferenceOverride[];
}

export interface BookingPolicy {
  id: string;
  label: string;
  preferredPlatforms: BookingPlatform[];
  allowedExecutionModes: ExecutionMode[];
  calendarEnabled: boolean;
  assistedBookingDefault: boolean;
  allowAutoBook: boolean;
}

export interface User {
  id: string;
  firstName: string;
  homeCity: string;
  homeNeighborhood: string;
  timezone: string;
  selectedPersonaId: PersonaId;
  dineWithSources: string[];
  discoveryControlLabel: string;
  bookingPolicyId: string;
  baseOverrides: PreferenceOverrides;
  contextOverrides: ContextPreferenceOverride[];
}

export interface ResolvedUserPreferences extends BasePreferences {
  noveltyWeight: number;
  ratingWeight: number;
}

export interface Venue {
  id: string;
  name: string;
  city: string;
  cuisine: string;
  neighborhood: string;
  priceTier: PriceTier;
  bookingPlatform: BookingPlatform;
  bookingUrl: string;
  requiresCard?: boolean;
  cancellationDeadline?: string;
  cancellationFee?: string;
  executionModes: ExecutionMode[];
  occasionTypes: OccasionType[];
  availabilityByOccasion: Partial<Record<OccasionType, string[]>>;
  noveltyScore: number;
  ratingScore: number;
  baseAffinity: number;
  tags: string[];
  sourceMentions: VenueSourceMention[];
}

export interface Opportunity {
  id: string;
  venueId: string;
  contextType: PlanningContextType;
  title: string;
  summary: string;
  startDate: string;
  endDate: string;
  boost: number;
  sourceIds: string[];
}

export interface Alert {
  id: string;
  venueId: string;
  type: "watch_availability" | "opportunity_window" | "new_opening";
  status: "active" | "paused" | "resolved";
  message: string;
  createdAt: string;
  contextId?: string;
}

export interface VisitHistory {
  id: string;
  userId: string;
  actionId: string;
  venueId: string;
  venueName: string;
  cuisine: string;
  neighborhood: string;
  priceTier: PriceTier;
  occasionType: OccasionType;
  bookedAt: string;
  contextId: string;
}

export interface PlannerReason {
  label: string;
  contribution: number;
}

export interface DiningSlot {
  id: string;
  occasionType: OccasionType;
  scheduledDate: string;
  scheduledLabel: string;
  preferredTime: string;
  preferredTimeWindow: string;
}

export interface DiningAction {
  id: string;
  actionType: "dining";
  title: string;
  venueId: string;
  executionMode: ExecutionMode;
  status: "suggested" | "booked" | "cancelled" | "skipped" | "saved" | "watching";
  contextId: string;
}

export interface PlannerRecommendation extends DiningAction {
  name: string;
  meal: "Dinner" | "Brunch";
  occasionType: OccasionType;
  scheduledDate: string;
  scheduledLabel: string;
  preferredTimeWindow: string;
  cuisine: string;
  neighborhood: string;
  priceTier: PriceTier;
  bookingPlatform: BookingPlatform;
  bookingUrl: string;
  requiresCard: boolean;
  cancellationDeadline?: string;
  cancellationFee?: string;
  preferredTime: string;
  availabilityWindow: string;
  confidence: number;
  score: number;
  noveltyScore: number;
  ratingScore: number;
  whyPicked: string;
  rationale: string;
  reasonBreakdown: PlannerReason[];
  sourceMentions: VenueSourceMention[];
  dineWithSummary?: string;
  opportunitySummary?: string;
}

export interface WeeklyDiningPlan {
  weekOf: string;
  generatedAt: string;
  contextId: string;
  recommendations: PlannerRecommendation[];
}

export interface PlannerInput {
  user: User;
  personaPreset: PersonaPreset;
  planningContext: PlanningContext;
  venues: Venue[];
  sources: Source[];
  visitHistory: VisitHistory[];
  referenceDate: string;
  bookingPolicy?: BookingPolicy;
  opportunities?: Opportunity[];
  alerts?: Alert[];
}

export interface OccasionCandidateInput extends PlannerInput {
  occasionType: OccasionType;
  excludeActionIds?: string[];
  slot?: DiningSlot;
}

export interface BookingTimeCandidate {
  id: string;
  timeLabel: string;
  availabilityWindow: string;
  platform: BookingPlatform;
  handoffUrl: string;
  confidenceIndicator: AvailabilityConfidence;
  confidenceScore: number;
}

export interface BookingConfirmation {
  confirmationCode: string;
  handoffLabel: string;
  handoffUrl: string;
  externalReference: string;
}

export type ReservationManagementAction = "manage" | "cancel";

export interface ReservationManagementHandoff {
  actionType: ReservationManagementAction;
  platform: BookingPlatform;
  handoffUrl: string;
  handoffLabel: string;
  externalReference: string;
  platformStatus: "pending_handoff";
  proposedChanges?: {
    dateLabel: string;
    timeLabel: string;
    partySize: number;
  };
}

export interface DiningActionRecord extends PlannerRecommendation {
  bookedAt?: string;
  selectedTime?: string;
  confirmationCode?: string;
  externalReference?: string;
  bookingHandoffLabel?: string;
  bookingHandoffUrl?: string;
  bookingLink?: string;
  platformStatus?: "pending" | "confirmed" | "modified" | "cancelled" | "needs_review";
  platformReservationUrl?: string;
  reservationDate?: string;
  partySize?: number;
  lastManagedAt?: string;
  managementNote?: string;
  calendarStatus?: "not_started" | "placeholder_ready";
  calendarPlaceholderUrl?: string;
}

// Compatibility aliases used by the current v1 UI modules.
export type BasePreferenceProfile = BasePreferences;
export type UserProfileConfiguration = User;
export type UserDiningPreferences = ResolvedUserPreferences;
export type RestaurantSeed = Venue;
export type BookingHistoryEntry = VisitHistory;
