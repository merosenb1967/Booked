import {
  homeOpportunityPlanningContext,
  homeRecurringPlanningContext,
  personaPresets,
  sampleTrip,
  tripPlanningContext,
} from "./personaPresets";
import { resolveUserDiningPreferences } from "../lib/preferenceResolver";
import { appName } from "../lib/brand";
import type {
  Alert,
  BookingPolicy,
  Opportunity,
  PersonaId,
  User,
  VisitHistory,
} from "../lib/plannerTypes";

export interface PersonaScenario {
  user: User;
  bookingPolicy: BookingPolicy;
  visitHistory: VisitHistory[];
  opportunities: Opportunity[];
  alerts: Alert[];
  feedbackEntries: { mood: string; notes: string; timestamp: string }[];
  uiProfile: {
    modeLabel: string;
    bookingLabel: string;
    summary: string;
    opportunityTone: string;
  };
}

export const samplePlanningContext = homeRecurringPlanningContext;
export const sampleOpportunityPlanningContext = homeOpportunityPlanningContext;
export const sampleTripPlanningContext = tripPlanningContext;
export const sampleTrips = [sampleTrip];

const casualBookingPolicy: BookingPolicy = {
  id: "policy-casual-v1",
  label: "Calendar-first casual planning",
  preferredPlatforms: ["Direct", "OpenTable"],
  allowedExecutionModes: ["calendar_only", "booking_link", "watch_and_alert"],
  calendarEnabled: true,
  assistedBookingDefault: false,
  allowAutoBook: false,
};

const foodieBookingPolicy: BookingPolicy = {
  id: "policy-foodie-v1",
  label: "Foodie concierge handoff",
  preferredPlatforms: ["Resy", "Tock", "OpenTable", "Direct"],
  allowedExecutionModes: [
    "assisted_booking",
    "booking_link",
    "calendar_only",
    "watch_and_alert",
  ],
  calendarEnabled: true,
  assistedBookingDefault: true,
  allowAutoBook: false,
};

const vipBookingPolicy: BookingPolicy = {
  id: "policy-vip-v1",
  label: "VIP future auto-book rules",
  preferredPlatforms: ["Tock", "Resy", "OpenTable"],
  allowedExecutionModes: [
    "auto_book",
    "assisted_booking",
    "watch_and_alert",
    "booking_link",
    "calendar_only",
  ],
  calendarEnabled: true,
  assistedBookingDefault: true,
  allowAutoBook: true,
};

const casualUser: User = {
  id: "user-camille-houston",
  firstName: "Camille",
  homeCity: "Houston",
  homeNeighborhood: "Heights",
  timezone: "America/Chicago",
  selectedPersonaId: "casual",
  dineWithSources: ["houstonia"],
  discoveryControlLabel: "Proven favorites ←→ New discoveries",
  bookingPolicyId: casualBookingPolicy.id,
  baseOverrides: {
    cuisinePreferences: [
      { cuisine: "Italian", weight: 0.9 },
      { cuisine: "American", weight: 0.82 },
      { cuisine: "Southern", weight: 0.76 },
    ],
    geographyPreferences: [
      { neighborhood: "Heights", weight: 1 },
      { neighborhood: "Montrose", weight: 0.72 },
      { neighborhood: "River Oaks", weight: 0.54 },
    ],
    pricePreference: {
      targetTier: 2,
      flexibility: 1,
    },
    discoveryPreference: 22,
  },
  contextOverrides: [],
};

const foodieUser: User = {
  id: "user-lena-houston",
  firstName: "Lena",
  homeCity: "Houston",
  homeNeighborhood: "Montrose",
  timezone: "America/Chicago",
  selectedPersonaId: "foodie",
  dineWithSources: ["eater-houston", "thrillist-houston", "houstonia"],
  discoveryControlLabel: "Proven favorites ←→ New discoveries",
  bookingPolicyId: foodieBookingPolicy.id,
  baseOverrides: {
    cuisinePreferences: [
      { cuisine: "Japanese", weight: 1 },
      { cuisine: "Italian", weight: 0.9 },
      { cuisine: "French", weight: 0.72 },
      { cuisine: "Southern", weight: 0.45 },
    ],
    geographyPreferences: [
      { neighborhood: "Montrose", weight: 1 },
      { neighborhood: "River Oaks", weight: 0.82 },
      { neighborhood: "Heights", weight: 0.68 },
    ],
    pricePreference: {
      targetTier: 3,
      flexibility: 1,
    },
    discoveryPreference: 64,
  },
  contextOverrides: [
    {
      contextType: "home_opportunity",
      overrides: {
        discoveryPreference: 78,
      },
    },
    {
      contextType: "trip",
      overrides: {
        discoveryPreference: 72,
        geographyPreferences: [
          { neighborhood: "West Village", weight: 1 },
          { neighborhood: "SoHo", weight: 0.82 },
          { neighborhood: "NoMad", weight: 0.64 },
        ],
      },
    },
  ],
};

const vipUser: User = {
  id: "user-alexander-houston",
  firstName: "Alexander",
  homeCity: "Houston",
  homeNeighborhood: "River Oaks",
  timezone: "America/Chicago",
  selectedPersonaId: "vip",
  dineWithSources: ["michelin-guide", "eater-houston", "houstonia"],
  discoveryControlLabel: "Proven favorites ←→ New discoveries",
  bookingPolicyId: vipBookingPolicy.id,
  baseOverrides: {
    cuisinePreferences: [
      { cuisine: "French", weight: 1 },
      { cuisine: "Mediterranean tasting", weight: 0.94 },
      { cuisine: "Japanese", weight: 0.88 },
    ],
    geographyPreferences: [
      { neighborhood: "Montrose", weight: 1 },
      { neighborhood: "River Oaks", weight: 0.94 },
      { neighborhood: "Midtown", weight: 0.78 },
    ],
    pricePreference: {
      targetTier: 4,
      flexibility: 1,
    },
    discoveryPreference: 58,
  },
  contextOverrides: [
    {
      contextType: "home_opportunity",
      overrides: {
        discoveryPreference: 70,
      },
    },
    {
      contextType: "trip",
      overrides: {
        discoveryPreference: 80,
      },
    },
  ],
};

const casualVisitHistory: VisitHistory[] = [
  {
    id: "visit-coltivare-20260405",
    userId: casualUser.id,
    actionId: "action-coltivare-20260405",
    venueId: "coltivare",
    venueName: "Coltivare",
    cuisine: "Italian",
    neighborhood: "Heights",
    priceTier: 2,
    occasionType: "dinner",
    bookedAt: "2026-04-05",
    contextId: samplePlanningContext.id,
  },
  {
    id: "visit-common-bond-20260330",
    userId: casualUser.id,
    actionId: "action-common-bond-20260330",
    venueId: "common-bond",
    venueName: "Common Bond Bistro",
    cuisine: "French-American",
    neighborhood: "Montrose",
    priceTier: 2,
    occasionType: "brunch",
    bookedAt: "2026-03-30",
    contextId: samplePlanningContext.id,
  },
  {
    id: "visit-backstreet-cafe-20260310",
    userId: casualUser.id,
    actionId: "action-backstreet-cafe-20260310",
    venueId: "backstreet-cafe",
    venueName: "Backstreet Cafe",
    cuisine: "Southern",
    neighborhood: "River Oaks",
    priceTier: 3,
    occasionType: "brunch",
    bookedAt: "2026-03-10",
    contextId: samplePlanningContext.id,
  },
];

const foodieVisitHistory: VisitHistory[] = [
  {
    id: "visit-ostia-20260328",
    userId: foodieUser.id,
    actionId: "action-ostia-20260328",
    venueId: "ostia",
    venueName: "Ostia",
    cuisine: "Italian",
    neighborhood: "Montrose",
    priceTier: 3,
    occasionType: "dinner",
    bookedAt: "2026-03-28",
    contextId: samplePlanningContext.id,
  },
  {
    id: "visit-tiny-boxwoods-20260314",
    userId: foodieUser.id,
    actionId: "action-tiny-boxwoods-20260314",
    venueId: "tiny-boxwoods",
    venueName: "Tiny Boxwoods",
    cuisine: "American",
    neighborhood: "River Oaks",
    priceTier: 3,
    occasionType: "brunch",
    bookedAt: "2026-03-14",
    contextId: samplePlanningContext.id,
  },
  {
    id: "visit-uchi-houston-20260221",
    userId: foodieUser.id,
    actionId: "action-uchi-houston-20260221",
    venueId: "uchi-houston",
    venueName: "Uchi Houston",
    cuisine: "Japanese",
    neighborhood: "Montrose",
    priceTier: 4,
    occasionType: "dinner",
    bookedAt: "2026-02-21",
    contextId: samplePlanningContext.id,
  },
  {
    id: "visit-backstreet-cafe-20251215",
    userId: foodieUser.id,
    actionId: "action-backstreet-cafe-20251215",
    venueId: "backstreet-cafe",
    venueName: "Backstreet Cafe",
    cuisine: "Southern",
    neighborhood: "River Oaks",
    priceTier: 3,
    occasionType: "brunch",
    bookedAt: "2025-12-15",
    contextId: samplePlanningContext.id,
  },
];

const vipVisitHistory: VisitHistory[] = [
  {
    id: "visit-uchi-houston-20260326",
    userId: vipUser.id,
    actionId: "action-uchi-houston-20260326",
    venueId: "uchi-houston",
    venueName: "Uchi Houston",
    cuisine: "Japanese",
    neighborhood: "Montrose",
    priceTier: 4,
    occasionType: "dinner",
    bookedAt: "2026-03-26",
    contextId: samplePlanningContext.id,
  },
  {
    id: "visit-rosie-cannonball-20260308",
    userId: vipUser.id,
    actionId: "action-rosie-cannonball-20260308",
    venueId: "rosie-cannonball",
    venueName: "Rosie Cannonball",
    cuisine: "Mediterranean",
    neighborhood: "Montrose",
    priceTier: 3,
    occasionType: "dinner",
    bookedAt: "2026-03-08",
    contextId: samplePlanningContext.id,
  },
  {
    id: "visit-brennans-20260218",
    userId: vipUser.id,
    actionId: "action-brennans-20260218",
    venueId: "brennans",
    venueName: "Brennan's of Houston",
    cuisine: "Creole",
    neighborhood: "Midtown",
    priceTier: 4,
    occasionType: "brunch",
    bookedAt: "2026-02-18",
    contextId: samplePlanningContext.id,
  },
];

const casualOpportunities: Opportunity[] = [
  {
    id: "opportunity-casual-easy-thursday",
    venueId: "coltivare",
    contextType: "home_opportunity",
    title: "Easy Thursday dinner slot",
    summary: "A lower-lift neighborhood dinner with an easy calendar handoff fits this week well.",
    startDate: "2026-04-18",
    endDate: "2026-04-30",
    boost: 0.42,
    sourceIds: ["houstonia", "friend-circuit"],
  },
];

const foodieOpportunities: Opportunity[] = [
  {
    id: "opportunity-spring-dine-with",
    venueId: "travail",
    contextType: "home_opportunity",
    title: "Spring Dine With pick",
    summary: "Fresh editorial attention makes this a good moment to prioritize a newer favorite.",
    startDate: "2026-04-18",
    endDate: "2026-04-30",
    boost: 0.72,
    sourceIds: ["thrillist-houston", "concierge-notes"],
  },
  {
    id: "opportunity-pondicheri-brunch",
    venueId: "pondicheri",
    contextType: "home_opportunity",
    title: "Brighter brunch discovery window",
    summary: "A strong choice when the user wants novelty without going fully formal.",
    startDate: "2026-04-15",
    endDate: "2026-04-28",
    boost: 0.61,
    sourceIds: ["thrillist-houston"],
  },
];

const vipOpportunities: Opportunity[] = [
  {
    id: "opportunity-vip-march-window",
    venueId: "march",
    contextType: "home_opportunity",
    title: "Priority premium dinner window",
    summary: "A high-touch opening worth acting on now for a marquee dinner slot.",
    startDate: "2026-04-18",
    endDate: "2026-04-30",
    boost: 0.94,
    sourceIds: ["michelin-guide", "concierge-notes"],
  },
  {
    id: "opportunity-vip-brasserie-brunch",
    venueId: "brasserie-19",
    contextType: "home_opportunity",
    title: "Premium brunch opening",
    summary: "A polished brunch with social energy and mock future auto-book readiness.",
    startDate: "2026-04-18",
    endDate: "2026-04-30",
    boost: 0.88,
    sourceIds: ["eater-houston", "houstonia"],
  },
];

const casualAlerts: Alert[] = [
  {
    id: "alert-casual-common-bond-calendar",
    venueId: "common-bond",
    type: "opportunity_window",
    status: "active",
    message: "A simple calendar-first brunch option is open this weekend.",
    createdAt: "2026-04-19",
    contextId: sampleOpportunityPlanningContext.id,
  },
];

const foodieAlerts: Alert[] = [
  {
    id: "alert-travail-watch",
    venueId: "travail",
    type: "watch_availability",
    status: "active",
    message: "Watch for earlier Thursday tables around 7:00 PM.",
    createdAt: "2026-04-19",
    contextId: sampleOpportunityPlanningContext.id,
  },
  {
    id: "alert-march-opportunity",
    venueId: "march",
    type: "opportunity_window",
    status: "active",
    message: "Keep March visible for special-occasion planning this week.",
    createdAt: "2026-04-17",
    contextId: samplePlanningContext.id,
  },
];

const vipAlerts: Alert[] = [
  {
    id: "alert-vip-march-priority",
    venueId: "march",
    type: "watch_availability",
    status: "active",
    message: "Priority dining window detected. Auto-book rules are staged for future release.",
    createdAt: "2026-04-20",
    contextId: sampleOpportunityPlanningContext.id,
  },
  {
    id: "alert-vip-brasserie-priority",
    venueId: "brasserie-19",
    type: "opportunity_window",
    status: "active",
    message: "High-urgency brunch opening surfaced for a premium social slot.",
    createdAt: "2026-04-19",
    contextId: sampleOpportunityPlanningContext.id,
  },
];

export const personaScenarios: Record<PersonaId, PersonaScenario> = {
  casual: {
    user: casualUser,
    bookingPolicy: casualBookingPolicy,
    visitHistory: casualVisitHistory,
    opportunities: casualOpportunities,
    alerts: casualAlerts,
    feedbackEntries: [
      {
        mood: "Good fit",
        notes: `${appName} kept things easy, nearby, and not too expensive. Repeat protection matters a lot.`,
        timestamp: "Today",
      },
    ],
    uiProfile: {
      modeLabel: "Calendar-first • low-lift",
      bookingLabel: "Walk-in friendly and reservation-optional where possible",
      summary: `Same ${appName} flow, tuned toward lower budget, easier logistics, and stronger no-repeat guardrails.`,
      opportunityTone: "Opportunities stay practical and low urgency.",
    },
  },
  foodie: {
    user: foodieUser,
    bookingPolicy: foodieBookingPolicy,
    visitHistory: foodieVisitHistory,
    opportunities: foodieOpportunities,
    alerts: foodieAlerts,
    feedbackEntries: [
      {
        mood: "Loved it",
        notes: "March-level service is exactly the vibe. Keep Thursday options feeling special.",
        timestamp: "Today",
      },
    ],
    uiProfile: {
      modeLabel: "Curated • discovery-forward",
      bookingLabel: `${appName} resolves the shortlist, then you step in when needed`,
      summary: `Same ${appName} flow, tuned toward editorial influence, stronger discovery, and curated intervention.`,
      opportunityTone: "Opportunities highlight source-driven openings and tastemaker moments.",
    },
  },
  vip: {
    user: vipUser,
    bookingPolicy: vipBookingPolicy,
    visitHistory: vipVisitHistory,
    opportunities: vipOpportunities,
    alerts: vipAlerts,
    feedbackEntries: [
      {
        mood: "Loved it",
        notes: "Keep premium tables in view and surface urgent openings early. Auto-booking rules should feel inevitable.",
        timestamp: "Today",
      },
    ],
    uiProfile: {
      modeLabel: "Premium • future auto-book",
      bookingLabel: "Mock auto-book rules staged with premium-first platform priorities",
      summary: `Same ${appName} flow, tuned toward higher urgency, premium restaurants, and future automation behavior.`,
      opportunityTone: "Opportunities surface as priority windows worth acting on now.",
    },
  },
};

export function getPersonaScenario(personaId: PersonaId): PersonaScenario {
  return personaScenarios[personaId] ?? personaScenarios.foodie;
}

export const sampleUser = personaScenarios.foodie.user;
export const sampleBookingPolicy = personaScenarios.foodie.bookingPolicy;
export const sampleOpportunities = personaScenarios.foodie.opportunities;
export const sampleAlerts = personaScenarios.foodie.alerts;
export const sampleVisitHistory = personaScenarios.foodie.visitHistory;

export const sampleUserPreferences = resolveUserDiningPreferences({
  personaPreset:
    personaPresets.find((preset) => preset.id === sampleUser.selectedPersonaId) ?? personaPresets[1],
  planningContext: samplePlanningContext,
  user: sampleUser,
});

// Compatibility exports for the current v1 UI.
export const sampleUserProfile = sampleUser;
export const sampleBookingHistory = sampleVisitHistory;
