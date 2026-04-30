export function toUiPreferences(preferences, selectedPersonaId) {
  return {
    selectedPersonaId,
    cuisines: preferences.cuisinePreferences.map((preference) => preference.cuisine),
    neighborhoods: preferences.geographyPreferences.map((preference) => preference.neighborhood),
    preferredDinnerTime: preferences.preferredTimes.dinner,
    preferredBrunchTime: preferences.preferredTimes.brunch,
    dinnerCount: preferences.diningSchedule.dinner.count,
    dinnerDays: preferences.diningSchedule.dinner.daysOfWeek,
    dinnerPreferredTimeWindow: preferences.diningSchedule.dinner.preferredTimeWindow,
    brunchCount: preferences.diningSchedule.brunch.count,
    brunchDays: preferences.diningSchedule.brunch.daysOfWeek,
    brunchPreferredTimeWindow: preferences.diningSchedule.brunch.preferredTimeWindow,
    discoveryPreference: preferences.discoveryPreference,
  };
}

export function mergeUiPreferences(currentPreferences, nextUiPreferences) {
  return {
    preferredTimes: {
      dinner: nextUiPreferences.preferredDinnerTime,
      brunch: nextUiPreferences.preferredBrunchTime,
    },
    occasionTypes: currentPreferences.occasionTypes,
    diningSchedule: {
      dinner: {
        ...currentPreferences.diningSchedule.dinner,
        cadence: "weekly",
        daysOfWeek: nextUiPreferences.dinnerDays,
        count: Number(nextUiPreferences.dinnerCount),
        preferredTimeWindow: nextUiPreferences.dinnerPreferredTimeWindow,
      },
      brunch: {
        ...currentPreferences.diningSchedule.brunch,
        cadence: "monthly",
        daysOfWeek: nextUiPreferences.brunchDays,
        count: Number(nextUiPreferences.brunchCount),
        preferredTimeWindow: nextUiPreferences.brunchPreferredTimeWindow,
      },
    },
    cuisinePreferences: nextUiPreferences.cuisines.map((cuisine) => {
      const existingPreference = currentPreferences.cuisinePreferences.find(
        (preference) => preference.cuisine === cuisine,
      );

      return {
        cuisine,
        weight: existingPreference?.weight ?? 0.7,
      };
    }),
    geographyPreferences: nextUiPreferences.neighborhoods.map((neighborhood) => {
      const existingPreference = currentPreferences.geographyPreferences.find(
        (preference) => preference.neighborhood === neighborhood,
      );

      return {
        neighborhood,
        weight: existingPreference?.weight ?? 0.65,
      };
    }),
    pricePreference: currentPreferences.pricePreference,
    allowCuisineRepeatOverride: currentPreferences.allowCuisineRepeatOverride,
    discoveryPreference: nextUiPreferences.discoveryPreference,
  };
}
