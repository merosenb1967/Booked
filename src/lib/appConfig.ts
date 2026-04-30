import { houstonRestaurants } from "../data/houstonRestaurants";
import { personaPresets } from "../data/personaPresets";
import { sources } from "../data/sources";

export const plannerReferenceDate = "2026-04-20";

export const cuisineOptions = [...new Set(houstonRestaurants.map((restaurant) => restaurant.cuisine))];

export const neighborhoodOptions = [
  ...new Set(houstonRestaurants.map((restaurant) => restaurant.neighborhood)),
];

export const feedbackMoods = ["Loved it", "Good fit", "Too safe", "Too far", "Wrong time"];

export const personaOptions = personaPresets.map((preset) => ({
  id: preset.id,
  label: preset.label,
}));

export const dineWithSourceOptions = sources.filter((source) => {
  return source.dineWithSupported || source.type === "local_editorial";
});

export const tripDestinationSuggestions = ["New York", "NYC", "New York City"];

export const initialFeedback = [
  {
    mood: "Loved it",
    notes: "March-level service is exactly the vibe. Keep Thursday options feeling special.",
    timestamp: "Today",
  },
];
