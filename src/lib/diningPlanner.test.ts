import { describe, expect, it } from "vitest";
import {
  homePlanningContext,
  personaPresets,
  tripPlanningContext,
} from "../data/personaPresets";
import { houstonVenues } from "../data/houstonRestaurants";
import {
  sampleAlerts,
  sampleBookingPolicy,
  sampleOpportunities,
  sampleUser,
  sampleVisitHistory,
} from "../data/sampleUser";
import { sources } from "../data/sources";
import { generateWeeklyDiningPlan, getOccasionCandidates } from "./diningPlanner";
import type { Venue } from "./plannerTypes";

const referenceDate = "2026-04-20";
const foodiePreset = personaPresets.find((preset) => preset.id === sampleUser.selectedPersonaId) ?? personaPresets[1];

describe("diningPlanner", () => {
  it("excludes restaurants booked within the last 90 days", () => {
    const candidates = getOccasionCandidates({
      user: sampleUser,
      personaPreset: foodiePreset,
      planningContext: homePlanningContext,
      venues: houstonVenues,
      sources,
      visitHistory: sampleVisitHistory,
      referenceDate,
      bookingPolicy: sampleBookingPolicy,
      opportunities: sampleOpportunities,
      alerts: sampleAlerts,
      occasionType: "dinner",
    });

    expect(candidates.some((candidate) => candidate.venueId === "ostia")).toBe(false);
  });

  it("avoids repeating cuisine from the last 3 bookings unless override is enabled", () => {
    const japaneseTestRestaurants: Venue[] = [
      {
        id: "fresh-japanese",
        name: "Fresh Japanese",
        city: "Houston",
        cuisine: "Japanese",
        neighborhood: "Montrose",
        priceTier: 3,
        bookingPlatform: "Resy",
        bookingUrl: "https://bookings.booked.mock/resy/fresh-japanese",
        executionModes: ["assisted_booking", "booking_link"],
        occasionTypes: ["dinner"],
        availabilityByOccasion: { dinner: ["Thu 7:00-8:00 PM"] },
        noveltyScore: 0.7,
        ratingScore: 0.82,
        baseAffinity: 0.8,
        tags: [],
        sourceMentions: [],
      },
      {
        id: "backup-french",
        name: "Backup French",
        city: "Houston",
        cuisine: "French",
        neighborhood: "Montrose",
        priceTier: 3,
        bookingPlatform: "OpenTable",
        bookingUrl: "https://bookings.booked.mock/opentable/backup-french",
        executionModes: ["assisted_booking", "booking_link"],
        occasionTypes: ["dinner"],
        availabilityByOccasion: { dinner: ["Thu 7:00-8:00 PM"] },
        noveltyScore: 0.4,
        ratingScore: 0.78,
        baseAffinity: 0.7,
        tags: [],
        sourceMentions: [],
      },
    ];

    const recentJapaneseHistory = [
      {
        id: "visit-another-japanese-20260418",
        userId: sampleUser.id,
        venueId: "another-japanese",
        actionId: "action-another-japanese",
        venueName: "Another Japanese",
        cuisine: "Japanese",
        neighborhood: "Montrose",
        priceTier: 3,
        occasionType: "dinner" as const,
        bookedAt: "2026-04-18",
        contextId: homePlanningContext.id,
      },
    ];

    const strictCandidates = getOccasionCandidates({
      user: sampleUser,
      personaPreset: foodiePreset,
      planningContext: homePlanningContext,
      venues: japaneseTestRestaurants,
      sources,
      visitHistory: recentJapaneseHistory,
      referenceDate,
      bookingPolicy: sampleBookingPolicy,
      opportunities: sampleOpportunities,
      alerts: sampleAlerts,
      occasionType: "dinner",
    });

    const overrideCandidates = getOccasionCandidates({
      user: {
        ...sampleUser,
        baseOverrides: {
          ...sampleUser.baseOverrides,
          allowCuisineRepeatOverride: true,
        },
      },
      personaPreset: foodiePreset,
      planningContext: homePlanningContext,
      venues: japaneseTestRestaurants,
      sources,
      visitHistory: recentJapaneseHistory,
      referenceDate,
      bookingPolicy: sampleBookingPolicy,
      opportunities: sampleOpportunities,
      alerts: sampleAlerts,
      occasionType: "dinner",
    });

    expect(strictCandidates.some((candidate) => candidate.venueId === "fresh-japanese")).toBe(false);
    expect(overrideCandidates.some((candidate) => candidate.venueId === "fresh-japanese")).toBe(true);
  });

  it("uses weighted cuisine preferences when ranking candidates", () => {
    const testRestaurants: Venue[] = [
      {
        id: "french-choice",
        name: "French Choice",
        city: "Houston",
        cuisine: "French",
        neighborhood: "Montrose",
        priceTier: 3,
        bookingPlatform: "OpenTable",
        bookingUrl: "https://bookings.booked.mock/opentable/french-choice",
        executionModes: ["assisted_booking", "booking_link"],
        occasionTypes: ["dinner"],
        availabilityByOccasion: { dinner: ["Thu 7:00-8:00 PM"] },
        noveltyScore: 0.5,
        ratingScore: 0.76,
        baseAffinity: 0.7,
        tags: [],
        sourceMentions: [],
      },
      {
        id: "italian-choice",
        name: "Italian Choice",
        city: "Houston",
        cuisine: "Italian",
        neighborhood: "Montrose",
        priceTier: 3,
        bookingPlatform: "Resy",
        bookingUrl: "https://bookings.booked.mock/resy/italian-choice",
        executionModes: ["assisted_booking", "booking_link"],
        occasionTypes: ["dinner"],
        availabilityByOccasion: { dinner: ["Thu 7:00-8:00 PM"] },
        noveltyScore: 0.5,
        ratingScore: 0.76,
        baseAffinity: 0.7,
        tags: [],
        sourceMentions: [],
      },
    ];

    const candidates = getOccasionCandidates({
      user: {
        ...sampleUser,
        baseOverrides: {
          ...sampleUser.baseOverrides,
          cuisinePreferences: [
            { cuisine: "Italian", weight: 1 },
            { cuisine: "French", weight: 0.2 },
          ],
          geographyPreferences: [{ neighborhood: "Montrose", weight: 1 }],
          allowCuisineRepeatOverride: true,
        },
      },
      personaPreset: foodiePreset,
      planningContext: homePlanningContext,
      venues: testRestaurants,
      sources,
      visitHistory: [],
      referenceDate,
      bookingPolicy: sampleBookingPolicy,
      opportunities: sampleOpportunities,
      alerts: sampleAlerts,
      occasionType: "dinner",
    });

    expect(candidates[0]?.venueId).toBe("italian-choice");
  });

  it("outputs a weekly plan with separate dinner and brunch recommendations and explanations", () => {
    const weeklyPlan = generateWeeklyDiningPlan({
      user: {
        ...sampleUser,
        baseOverrides: {
          ...sampleUser.baseOverrides,
          diningSchedule: {
            dinner: {
              cadence: "weekly",
              daysOfWeek: ["thursday", "saturday"],
              dates: [],
              count: 2,
              preferredTimeWindow: "7:00 PM - 8:30 PM",
            },
            brunch: {
              cadence: "monthly",
              daysOfWeek: ["sunday"],
              dates: [],
              count: 1,
              preferredTimeWindow: "11:00 AM - 12:30 PM",
            },
          },
        },
      },
      personaPreset: foodiePreset,
      planningContext: homePlanningContext,
      venues: houstonVenues,
      sources,
      visitHistory: sampleVisitHistory,
      referenceDate,
      bookingPolicy: sampleBookingPolicy,
      opportunities: sampleOpportunities,
      alerts: sampleAlerts,
    });

    expect(weeklyPlan.recommendations).toHaveLength(3);
    expect(weeklyPlan.recommendations.map((recommendation) => recommendation.occasionType)).toEqual([
      "dinner",
      "dinner",
      "brunch",
    ]);
    expect(weeklyPlan.recommendations.every((recommendation) => recommendation.whyPicked.length > 0)).toBe(
      true,
    );
    expect(weeklyPlan.recommendations.every((recommendation) => recommendation.scheduledDate.length > 0)).toBe(
      true,
    );
  });

  it("boosts venues aligned with preferred Dine With sources", () => {
    const sourceWeightedVenues: Venue[] = [
      {
        id: "dine-with-pick",
        name: "Dine With Pick",
        city: "Houston",
        cuisine: "New American",
        neighborhood: "Montrose",
        priceTier: 3,
        bookingPlatform: "Resy",
        bookingUrl: "https://bookings.booked.mock/resy/dine-with-pick",
        executionModes: ["assisted_booking", "booking_link"],
        occasionTypes: ["dinner"],
        availabilityByOccasion: { dinner: ["Thu 7:00-8:00 PM"] },
        noveltyScore: 0.64,
        ratingScore: 0.84,
        baseAffinity: 0.78,
        tags: [],
        sourceMentions: [
          {
            sourceId: "eater-houston",
            note: "Featured in a Dine With roundup.",
            sentiment: "positive",
            relevance: 0.95,
            featureType: "dine_with",
          },
        ],
      },
      {
        id: "non-dine-with-pick",
        name: "Non Dine With Pick",
        city: "Houston",
        cuisine: "New American",
        neighborhood: "Montrose",
        priceTier: 3,
        bookingPlatform: "Resy",
        bookingUrl: "https://bookings.booked.mock/resy/non-dine-with-pick",
        executionModes: ["assisted_booking", "booking_link"],
        occasionTypes: ["dinner"],
        availabilityByOccasion: { dinner: ["Thu 7:00-8:00 PM"] },
        noveltyScore: 0.64,
        ratingScore: 0.84,
        baseAffinity: 0.78,
        tags: [],
        sourceMentions: [
          {
            sourceId: "friend-circuit",
            note: "A solid friend recommendation.",
            sentiment: "positive",
            relevance: 0.95,
            featureType: "local_tip",
          },
        ],
      },
    ];

    const candidates = getOccasionCandidates({
      user: sampleUser,
      personaPreset: foodiePreset,
      planningContext: homePlanningContext,
      venues: sourceWeightedVenues,
      sources,
      visitHistory: [],
      referenceDate,
      bookingPolicy: sampleBookingPolicy,
      opportunities: [],
      alerts: [],
      occasionType: "dinner",
    });

    expect(candidates[0]?.venueId).toBe("dine-with-pick");
    expect(candidates[0]?.dineWithSummary).toContain("Eater");
  });

  it("uses the discovery control to balance novelty and rating", () => {
    const discoveryTestVenues: Venue[] = [
      {
        id: "proven-favorite",
        name: "Proven Favorite",
        city: "Houston",
        cuisine: "Italian",
        neighborhood: "Montrose",
        priceTier: 3,
        bookingPlatform: "Resy",
        bookingUrl: "https://bookings.booked.mock/resy/proven-favorite",
        executionModes: ["assisted_booking", "booking_link"],
        occasionTypes: ["dinner"],
        availabilityByOccasion: { dinner: ["Thu 7:00-8:00 PM"] },
        noveltyScore: 0.25,
        ratingScore: 0.98,
        baseAffinity: 0.84,
        tags: [],
        sourceMentions: [],
      },
      {
        id: "new-discovery",
        name: "New Discovery",
        city: "Houston",
        cuisine: "Italian",
        neighborhood: "Montrose",
        priceTier: 3,
        bookingPlatform: "Resy",
        bookingUrl: "https://bookings.booked.mock/resy/new-discovery",
        executionModes: ["assisted_booking", "booking_link"],
        occasionTypes: ["dinner"],
        availabilityByOccasion: { dinner: ["Thu 7:00-8:00 PM"] },
        noveltyScore: 0.95,
        ratingScore: 0.72,
        baseAffinity: 0.84,
        tags: [],
        sourceMentions: [],
      },
    ];

    const provenCandidates = getOccasionCandidates({
      user: {
        ...sampleUser,
        baseOverrides: {
          ...sampleUser.baseOverrides,
          discoveryPreference: 10,
        },
      },
      personaPreset: foodiePreset,
      planningContext: homePlanningContext,
      venues: discoveryTestVenues,
      sources,
      visitHistory: [],
      referenceDate,
      bookingPolicy: sampleBookingPolicy,
      opportunities: [],
      alerts: [],
      occasionType: "dinner",
    });

    const discoveryCandidates = getOccasionCandidates({
      user: {
        ...sampleUser,
        baseOverrides: {
          ...sampleUser.baseOverrides,
          discoveryPreference: 95,
        },
      },
      personaPreset: foodiePreset,
      planningContext: homePlanningContext,
      venues: discoveryTestVenues,
      sources,
      visitHistory: [],
      referenceDate,
      bookingPolicy: sampleBookingPolicy,
      opportunities: [],
      alerts: [],
      occasionType: "dinner",
    });

    expect(provenCandidates[0]?.venueId).toBe("proven-favorite");
    expect(discoveryCandidates[0]?.venueId).toBe("new-discovery");
  });

  it("respects bounded trip planning dates and city matching", () => {
    const tripVenues: Venue[] = [
      {
        id: "trip-dinner",
        name: "Trip Dinner",
        city: "New York",
        cuisine: "French",
        neighborhood: "West Village",
        priceTier: 4,
        bookingPlatform: "Resy",
        bookingUrl: "https://bookings.booked.mock/resy/trip-dinner",
        executionModes: ["assisted_booking", "booking_link"],
        occasionTypes: ["dinner"],
        availabilityByOccasion: { dinner: ["Fri 7:30-8:30 PM"] },
        noveltyScore: 0.7,
        ratingScore: 0.92,
        baseAffinity: 0.83,
        tags: [],
        sourceMentions: [],
      },
      {
        id: "wrong-city",
        name: "Wrong City",
        city: "Houston",
        cuisine: "French",
        neighborhood: "Montrose",
        priceTier: 4,
        bookingPlatform: "Resy",
        bookingUrl: "https://bookings.booked.mock/resy/wrong-city",
        executionModes: ["assisted_booking", "booking_link"],
        occasionTypes: ["dinner"],
        availabilityByOccasion: { dinner: ["Fri 7:30-8:30 PM"] },
        noveltyScore: 0.7,
        ratingScore: 0.92,
        baseAffinity: 0.83,
        tags: [],
        sourceMentions: [],
      },
    ];

    const inRangeCandidates = getOccasionCandidates({
      user: sampleUser,
      personaPreset: foodiePreset,
      planningContext: tripPlanningContext,
      venues: tripVenues,
      sources,
      visitHistory: [],
      referenceDate: "2026-05-16",
      bookingPolicy: sampleBookingPolicy,
      opportunities: [],
      alerts: [],
      occasionType: "dinner",
    });

    const outOfRangeCandidates = getOccasionCandidates({
      user: sampleUser,
      personaPreset: foodiePreset,
      planningContext: tripPlanningContext,
      venues: tripVenues,
      sources,
      visitHistory: [],
      referenceDate: "2026-05-22",
      bookingPolicy: sampleBookingPolicy,
      opportunities: [],
      alerts: [],
      occasionType: "dinner",
    });

    expect(inRangeCandidates).toHaveLength(1);
    expect(inRangeCandidates[0]?.venueId).toBe("trip-dinner");
    expect(outOfRangeCandidates).toHaveLength(0);
  });
});
