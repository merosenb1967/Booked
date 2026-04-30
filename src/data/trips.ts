import { chicagoTripVenues, newYorkTripVenues } from "./tripVenues";
import type {
  DiningActionRecord,
  Opportunity,
  PlanningContext,
  PreferenceOverrides,
  Trip,
  Venue,
} from "../lib/plannerTypes";

export interface TripSeedRecord {
  trip: Trip;
  planningContext: PlanningContext;
  status: "upcoming" | "past";
  venues: Venue[];
  opportunities: Opportunity[];
  preferenceOverrides: PreferenceOverrides;
  summary: string;
  pastDiningActions?: DiningActionRecord[];
}

export interface TripDestinationTemplate {
  id: string;
  city: string;
  label: string;
  timezone: string;
  primaryNeighborhoods: string[];
  defaultNotes: string;
  defaultPartySize: number;
  venues: Venue[];
  opportunities: Opportunity[];
  preferenceOverrides: PreferenceOverrides;
}

function buildTripPlanningContext(trip: Trip): PlanningContext {
  return {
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
  };
}

export const tripDestinationTemplates: TripDestinationTemplate[] = [
  {
    id: "new-york",
    city: "New York",
    label: "New York",
    timezone: "America/New_York",
    primaryNeighborhoods: ["West Village", "SoHo", "NoMad"],
    defaultNotes: "Short trip with one standout dinner and one polished brunch.",
    defaultPartySize: 2,
    venues: newYorkTripVenues,
    opportunities: [
      {
        id: "trip-opportunity-nyc-resy",
        venueId: "don-angie",
        contextType: "trip",
        title: "Hard-to-book dinner window",
        summary: "A Saturday evening Resy window is trending open earlier than usual for this trip.",
        startDate: "2026-05-15",
        endDate: "2026-05-17",
        boost: 0.2,
        sourceIds: ["thrillist-houston", "michelin-guide"],
      },
      {
        id: "trip-opportunity-nyc-brunch",
        venueId: "lodi",
        contextType: "trip",
        title: "Low-friction brunch anchor",
        summary: "Lodi is showing a calmer Sunday brunch window that pairs well with a travel day.",
        startDate: "2026-05-16",
        endDate: "2026-05-18",
        boost: 0.14,
        sourceIds: ["michelin-guide"],
      },
    ],
    preferenceOverrides: {
      diningSchedule: {
        dinner: {
          cadence: "concierge_suggested",
          daysOfWeek: [],
          dates: [],
          count: 2,
          preferredTimeWindow: "7:30 PM - 9:00 PM",
        },
        brunch: {
          cadence: "weekend_mornings",
          daysOfWeek: ["saturday", "sunday"],
          dates: [],
          count: 1,
          preferredTimeWindow: "11:00 AM - 12:30 PM",
        },
      },
      preferredTimes: {
        dinner: "7:45 PM",
        brunch: "11:15 AM",
      },
      geographyPreferences: [
        { neighborhood: "West Village", weight: 1 },
        { neighborhood: "SoHo", weight: 0.82 },
        { neighborhood: "NoMad", weight: 0.7 },
      ],
      discoveryPreference: 72,
    },
  },
  {
    id: "chicago",
    city: "Chicago",
    label: "Chicago",
    timezone: "America/Chicago",
    primaryNeighborhoods: ["West Loop", "Logan Square", "Fulton Market"],
    defaultNotes: "Long weekend with one design-forward dinner and one easy neighborhood brunch.",
    defaultPartySize: 2,
    venues: chicagoTripVenues,
    opportunities: [
      {
        id: "trip-opportunity-chi-tock",
        venueId: "elske",
        contextType: "trip",
        title: "Premium dinner moment",
        summary: "Elske has a high-quality Tock window that makes this trip feel special without overloading the itinerary.",
        startDate: "2026-06-11",
        endDate: "2026-06-14",
        boost: 0.22,
        sourceIds: ["michelin-guide", "thrillist-houston"],
      },
      {
        id: "trip-opportunity-chi-brunch",
        venueId: "publican-quality-bread",
        contextType: "trip",
        title: "Easy final-morning brunch",
        summary: "Publican Quality Bread Cafe is a strong walk-up-leaning brunch option before departure.",
        startDate: "2026-06-12",
        endDate: "2026-06-14",
        boost: 0.12,
        sourceIds: ["houstonia"],
      },
    ],
    preferenceOverrides: {
      diningSchedule: {
        dinner: {
          cadence: "concierge_suggested",
          daysOfWeek: [],
          dates: [],
          count: 2,
          preferredTimeWindow: "7:15 PM - 8:45 PM",
        },
        brunch: {
          cadence: "weekend_mornings",
          daysOfWeek: ["saturday", "sunday"],
          dates: [],
          count: 1,
          preferredTimeWindow: "10:45 AM - 12:15 PM",
        },
      },
      preferredTimes: {
        dinner: "7:30 PM",
        brunch: "11:00 AM",
      },
      geographyPreferences: [
        { neighborhood: "West Loop", weight: 1 },
        { neighborhood: "Logan Square", weight: 0.74 },
        { neighborhood: "Fulton Market", weight: 0.68 },
      ],
      cuisinePreferences: [
        { cuisine: "Mediterranean", weight: 0.92 },
        { cuisine: "Midwestern Italian", weight: 0.82 },
        { cuisine: "Scandinavian", weight: 0.72 },
      ],
      discoveryPreference: 65,
    },
  },
];

const pastAustinTrip: Trip = {
  id: "trip-austin-march-2026",
  label: "Austin Weekend",
  city: "Austin",
  timezone: "America/Chicago",
  startDate: "2026-03-06",
  endDate: "2026-03-08",
  primaryNeighborhoods: ["Downtown", "East Austin", "South Congress"],
  partySize: 2,
  notes: "A past trip centered on one fun dinner and one lower-lift brunch.",
};

export const seedTripRecords: TripSeedRecord[] = [
  {
    trip: {
      id: "trip-nyc-may-2026",
      label: "New York Weekend",
      city: "New York",
      timezone: "America/New_York",
      startDate: "2026-05-15",
      endDate: "2026-05-18",
      primaryNeighborhoods: ["West Village", "SoHo", "NoMad"],
      partySize: 2,
      notes: "Short trip with one harder-to-book dinner and one casual brunch.",
    },
    planningContext: buildTripPlanningContext({
      id: "trip-nyc-may-2026",
      label: "New York Weekend",
      city: "New York",
      timezone: "America/New_York",
      startDate: "2026-05-15",
      endDate: "2026-05-18",
      primaryNeighborhoods: ["West Village", "SoHo", "NoMad"],
      partySize: 2,
      notes: "Short trip with one harder-to-book dinner and one casual brunch.",
    }),
    status: "upcoming",
    venues: newYorkTripVenues,
    opportunities: tripDestinationTemplates[0].opportunities,
    preferenceOverrides: tripDestinationTemplates[0].preferenceOverrides,
    summary: "A polished first-night dinner and one easy brunch, still tuned to the current persona.",
  },
  {
    trip: {
      id: "trip-chicago-june-2026",
      label: "Chicago Long Weekend",
      city: "Chicago",
      timezone: "America/Chicago",
      startDate: "2026-06-11",
      endDate: "2026-06-14",
      primaryNeighborhoods: ["West Loop", "Logan Square", "Fulton Market"],
      partySize: 2,
      notes: "Long weekend with one premium dinner and one lower-friction brunch.",
    },
    planningContext: buildTripPlanningContext({
      id: "trip-chicago-june-2026",
      label: "Chicago Long Weekend",
      city: "Chicago",
      timezone: "America/Chicago",
      startDate: "2026-06-11",
      endDate: "2026-06-14",
      primaryNeighborhoods: ["West Loop", "Logan Square", "Fulton Market"],
      partySize: 2,
      notes: "Long weekend with one premium dinner and one lower-friction brunch.",
    }),
    status: "upcoming",
    venues: chicagoTripVenues,
    opportunities: tripDestinationTemplates[1].opportunities,
    preferenceOverrides: tripDestinationTemplates[1].preferenceOverrides,
    summary: "More discovery-forward than New York, but still anchored by one reliable dinner move.",
  },
  {
    trip: pastAustinTrip,
    planningContext: buildTripPlanningContext(pastAustinTrip),
    status: "past",
    venues: [],
    opportunities: [
      {
        id: "trip-opportunity-austin-dinner",
        venueId: "este",
        contextType: "trip",
        title: "Strong buzzy dinner opening",
        summary: "During the trip, Este had a timely opening that made the weekend feel more intentional.",
        startDate: "2026-03-06",
        endDate: "2026-03-07",
        boost: 0.19,
        sourceIds: ["eater-houston", "thrillist-houston"],
      },
    ],
    preferenceOverrides: {
      diningSchedule: {
        dinner: {
          cadence: "selected_dates",
          daysOfWeek: [],
          dates: ["2026-03-06"],
          count: 1,
          preferredTimeWindow: "7:00 PM - 8:30 PM",
        },
        brunch: {
          cadence: "selected_dates",
          daysOfWeek: [],
          dates: ["2026-03-08"],
          count: 1,
          preferredTimeWindow: "10:30 AM - 12:00 PM",
        },
      },
      preferredTimes: {
        dinner: "7:15 PM",
        brunch: "10:45 AM",
      },
      geographyPreferences: [
        { neighborhood: "East Austin", weight: 1 },
        { neighborhood: "South Congress", weight: 0.72 },
      ],
      discoveryPreference: 68,
    },
    summary: "A completed trip kept here as a reference state for past planning history.",
    pastDiningActions: [
      {
        id: "trip-austin-march-2026-este-dinner",
        actionType: "dining",
        title: "Este",
        venueId: "este",
        executionMode: "assisted_booking",
        status: "booked",
        contextId: pastAustinTrip.id,
        name: "Este",
        meal: "Dinner",
        occasionType: "dinner",
        cuisine: "Mexican Seafood",
        neighborhood: "East Austin",
        priceTier: 3,
        bookingPlatform: "Resy",
        bookingUrl: "https://bookings.booked.mock/resy/este",
        preferredTime: "7:15 PM",
        availabilityWindow: "Fri 7:00-8:00 PM",
        confidence: 87,
        score: 89,
        noveltyScore: 0.78,
        ratingScore: 0.9,
        whyPicked: "Chosen for strong trip energy, a neighborhood fit, and timely availability.",
        rationale: "Chosen for strong trip energy, a neighborhood fit, and timely availability.",
        reasonBreakdown: [
          { label: "a strong East Austin location fit", contribution: 18 },
          { label: "a smart balance of discovery and quality", contribution: 15 },
          { label: "a timely planning opportunity", contribution: 12 },
        ],
        sourceMentions: [],
        bookedAt: "2026-03-06",
        selectedTime: "7:30 PM",
        confirmationCode: "ATX-ESTE-22",
        bookingHandoffLabel: "Resy mock handoff",
        bookingHandoffUrl: "https://bookings.booked.mock/resy/este",
        calendarStatus: "placeholder_ready",
        calendarPlaceholderUrl: "booked://calendar/trip-austin-march-2026-este-dinner",
      },
      {
        id: "trip-austin-march-2026-proud-mary-brunch",
        actionType: "dining",
        title: "Proud Mary",
        venueId: "proud-mary",
        executionMode: "calendar_only",
        status: "booked",
        contextId: pastAustinTrip.id,
        name: "Proud Mary",
        meal: "Brunch",
        occasionType: "brunch",
        cuisine: "Cafe",
        neighborhood: "Downtown",
        priceTier: 2,
        bookingPlatform: "Direct",
        bookingUrl: "https://bookings.booked.mock/direct/proud-mary",
        preferredTime: "10:45 AM",
        availabilityWindow: "Sun 10:30-11:45 AM",
        confidence: 83,
        score: 81,
        noveltyScore: 0.58,
        ratingScore: 0.86,
        whyPicked: "Chosen for a lower-lift final-morning brunch with dependable timing.",
        rationale: "Chosen for a lower-lift final-morning brunch with dependable timing.",
        reasonBreakdown: [
          { label: "availability close to 10:45 AM", contribution: 12 },
          { label: "its strong track record and dependable quality", contribution: 14 },
        ],
        sourceMentions: [],
        bookedAt: "2026-03-08",
        selectedTime: "10:45 AM",
        confirmationCode: "ATX-PM-08",
        bookingHandoffLabel: "Direct mock handoff",
        bookingHandoffUrl: "https://bookings.booked.mock/direct/proud-mary",
        calendarStatus: "placeholder_ready",
        calendarPlaceholderUrl: "booked://calendar/trip-austin-march-2026-proud-mary-brunch",
      },
    ],
  },
];
