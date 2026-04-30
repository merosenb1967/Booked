import type { PersonaPreset, PlanningContext, Trip } from "../lib/plannerTypes";

export const homeRecurringPlanningContext: PlanningContext = {
  id: "home-recurring-houston",
  type: "home_recurring",
  label: "Houston Home",
  city: "Houston",
  timezone: "America/Chicago",
  neighborhoodFocus: ["Montrose", "Heights", "River Oaks"],
  notes: "Default weekly dining planning around home routines.",
};

export const homeOpportunityPlanningContext: PlanningContext = {
  id: "home-opportunity-houston",
  type: "home_opportunity",
  label: "Houston Opportunity Window",
  city: "Houston",
  timezone: "America/Chicago",
  neighborhoodFocus: ["Montrose", "Upper Kirby", "East Downtown"],
  opportunityId: "opportunity-spring-dine-with",
  notes: "Used when there is a time-sensitive dining moment or opening worth surfacing.",
};

export const sampleTrip: Trip = {
  id: "trip-nyc-may-2026",
  label: "New York Weekend",
  city: "New York",
  timezone: "America/New_York",
  startDate: "2026-05-15",
  endDate: "2026-05-18",
  primaryNeighborhoods: ["West Village", "SoHo", "NoMad"],
  partySize: 2,
  notes: "Short trip with one harder-to-book dinner and one casual brunch.",
};

export const tripPlanningContext: PlanningContext = {
  id: "trip-nyc-may-2026",
  type: "trip",
  label: "New York Trip",
  city: "New York",
  timezone: "America/New_York",
  startDate: sampleTrip.startDate,
  endDate: sampleTrip.endDate,
  tripId: sampleTrip.id,
  neighborhoodFocus: sampleTrip.primaryNeighborhoods,
  notes: sampleTrip.notes,
};

export const homePlanningContext = homeRecurringPlanningContext;

export const personaPresets: PersonaPreset[] = [
  {
    id: "casual",
    label: "Casual",
    description: "Easy wins, familiar neighborhoods, lighter coordination.",
    basePreferences: {
      diningSchedule: {
        dinner: {
          cadence: "weekly",
          daysOfWeek: ["thursday", "saturday"],
          dates: [],
          count: 2,
          preferredTimeWindow: "6:30 PM - 8:00 PM",
        },
        brunch: {
          cadence: "monthly",
          daysOfWeek: ["saturday"],
          dates: [],
          count: 1,
          preferredTimeWindow: "10:30 AM - 12:00 PM",
        },
      },
      preferredTimes: {
        dinner: "6:45 PM",
        brunch: "10:30 AM",
      },
      occasionTypes: ["dinner", "brunch"],
      cuisinePreferences: [
        { cuisine: "American", weight: 0.92 },
        { cuisine: "Italian", weight: 0.8 },
        { cuisine: "Southern", weight: 0.74 },
      ],
      geographyPreferences: [
        { neighborhood: "Montrose", weight: 0.84 },
        { neighborhood: "River Oaks", weight: 0.8 },
      ],
      pricePreference: {
        targetTier: 2,
        flexibility: 1,
      },
      allowCuisineRepeatOverride: false,
      discoveryPreference: 32,
    },
    contextOverrides: [
      {
        contextType: "home_opportunity",
        overrides: {
          discoveryPreference: 48,
        },
      },
      {
        contextType: "trip",
        overrides: {
          discoveryPreference: 54,
        },
      },
    ],
  },
  {
    id: "foodie",
    label: "Foodie",
    description: "Curated dining with strong taste matching and thoughtful variety.",
    basePreferences: {
      diningSchedule: {
        dinner: {
          cadence: "weekly",
          daysOfWeek: ["wednesday", "friday", "saturday"],
          dates: [],
          count: 3,
          preferredTimeWindow: "7:00 PM - 8:30 PM",
        },
        brunch: {
          cadence: "monthly",
          daysOfWeek: ["sunday"],
          dates: [],
          count: 2,
          preferredTimeWindow: "11:00 AM - 12:30 PM",
        },
      },
      preferredTimes: {
        dinner: "7:00 PM",
        brunch: "11:00 AM",
      },
      occasionTypes: ["dinner", "brunch"],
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
      allowCuisineRepeatOverride: false,
      discoveryPreference: 64,
    },
    contextOverrides: [
      {
        contextType: "home_opportunity",
        overrides: {
          discoveryPreference: 76,
        },
      },
      {
        contextType: "trip",
        overrides: {
          discoveryPreference: 74,
        },
      },
    ],
  },
  {
    id: "vip",
    label: "VIP",
    description: "High-touch dining with premium service and flexible price range.",
    basePreferences: {
      diningSchedule: {
        dinner: {
          cadence: "weekly",
          daysOfWeek: ["thursday", "friday", "saturday"],
          dates: [],
          count: 3,
          preferredTimeWindow: "7:30 PM - 9:00 PM",
        },
        brunch: {
          cadence: "monthly",
          daysOfWeek: ["saturday", "sunday"],
          dates: [],
          count: 2,
          preferredTimeWindow: "11:30 AM - 1:00 PM",
        },
      },
      preferredTimes: {
        dinner: "7:30 PM",
        brunch: "11:30 AM",
      },
      occasionTypes: ["dinner", "brunch"],
      cuisinePreferences: [
        { cuisine: "French", weight: 0.94 },
        { cuisine: "Japanese", weight: 0.88 },
        { cuisine: "Mediterranean tasting", weight: 0.84 },
      ],
      geographyPreferences: [
        { neighborhood: "Montrose", weight: 0.95 },
        { neighborhood: "River Oaks", weight: 0.9 },
      ],
      pricePreference: {
        targetTier: 4,
        flexibility: 1,
      },
      allowCuisineRepeatOverride: true,
      discoveryPreference: 58,
    },
    contextOverrides: [
      {
        contextType: "home_opportunity",
        overrides: {
          discoveryPreference: 72,
        },
      },
      {
        contextType: "trip",
        overrides: {
          discoveryPreference: 82,
        },
      },
    ],
  },
];
