import type {
  BasePreferences,
  ContextPreferenceOverride,
  PersonaPreset,
  PlanningContext,
  PreferenceOverrides,
  ResolvedUserPreferences,
  User,
} from "./plannerTypes";

function mergePreferenceOverrides(
  basePreferences: BasePreferences,
  override: PreferenceOverrides,
): BasePreferences {
  return {
    ...basePreferences,
    diningSchedule: {
      dinner: {
        ...basePreferences.diningSchedule.dinner,
        ...(override.diningSchedule?.dinner ?? {}),
      },
      brunch: {
        ...basePreferences.diningSchedule.brunch,
        ...(override.diningSchedule?.brunch ?? {}),
      },
    },
    preferredTimes: {
      ...basePreferences.preferredTimes,
      ...(override.preferredTimes ?? {}),
    },
    occasionTypes: override.occasionTypes ?? basePreferences.occasionTypes,
    cuisinePreferences: override.cuisinePreferences ?? basePreferences.cuisinePreferences,
    geographyPreferences: override.geographyPreferences ?? basePreferences.geographyPreferences,
    pricePreference: {
      ...basePreferences.pricePreference,
      ...(override.pricePreference ?? {}),
    },
    allowCuisineRepeatOverride:
      override.allowCuisineRepeatOverride ?? basePreferences.allowCuisineRepeatOverride,
    discoveryPreference: override.discoveryPreference ?? basePreferences.discoveryPreference,
  };
}

function getContextOverride(
  contextOverrides: ContextPreferenceOverride[],
  planningContext: PlanningContext,
): PreferenceOverrides {
  return contextOverrides
    .filter((override) => override.contextType === planningContext.type)
    .reduce((mergedOverrides, override) => {
      return {
        ...mergedOverrides,
        ...override.overrides,
        preferredTimes: {
          ...(mergedOverrides.preferredTimes ?? {}),
          ...(override.overrides.preferredTimes ?? {}),
        },
        pricePreference: {
          ...(mergedOverrides.pricePreference ?? {}),
          ...(override.overrides.pricePreference ?? {}),
        },
        diningSchedule: {
          ...(mergedOverrides.diningSchedule ?? {}),
          ...(override.overrides.diningSchedule ?? {}),
          dinner: {
            ...(mergedOverrides.diningSchedule?.dinner ?? {}),
            ...(override.overrides.diningSchedule?.dinner ?? {}),
          },
          brunch: {
            ...(mergedOverrides.diningSchedule?.brunch ?? {}),
            ...(override.overrides.diningSchedule?.brunch ?? {}),
          },
        },
      };
    }, {});
}

function toNoveltyWeight(discoveryPreference: number): number {
  return 0.35 + ((discoveryPreference / 100) * 0.9);
}

function toRatingWeight(discoveryPreference: number): number {
  return 1.35 - ((discoveryPreference / 100) * 0.75);
}

export function resolveUserDiningPreferences({
  personaPreset,
  planningContext,
  user,
}: {
  personaPreset: PersonaPreset;
  planningContext: PlanningContext;
  user: User;
}): ResolvedUserPreferences {
  const presetContextOverride = getContextOverride(
    personaPreset.contextOverrides,
    planningContext,
  );
  const userContextOverride = getContextOverride(user.contextOverrides, planningContext);

  const mergedPreferences = mergePreferenceOverrides(
    mergePreferenceOverrides(
      mergePreferenceOverrides(personaPreset.basePreferences, presetContextOverride),
      user.baseOverrides,
    ),
    userContextOverride,
  );

  return {
    ...mergedPreferences,
    noveltyWeight: toNoveltyWeight(mergedPreferences.discoveryPreference),
    ratingWeight: toRatingWeight(mergedPreferences.discoveryPreference),
  };
}
