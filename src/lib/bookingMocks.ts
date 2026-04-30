import type { PlannerRecommendation } from "./plannerTypes";

export function createMockBookingCandidates(recommendation: PlannerRecommendation) {
  const fallbackTimes =
    recommendation.occasionType === "dinner"
      ? ["6:45 PM", "7:00 PM", "7:30 PM", "8:00 PM"]
      : ["10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM"];

  return fallbackTimes.slice(0, 4).map((timeLabel, index) => ({
    id: `${recommendation.id}-slot-${index + 1}`,
    timeLabel,
    availabilityWindow: recommendation.availabilityWindow,
    platform: recommendation.bookingPlatform,
    handoffUrl: `${recommendation.bookingUrl}?slot=${encodeURIComponent(timeLabel)}`,
    confidenceIndicator: ["High", "High", "Medium", "Low"][index] ?? "Medium",
    confidenceScore: Math.max(58, recommendation.confidence - (index * 7)),
  }));
}
