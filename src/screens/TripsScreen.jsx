import React from "react";
import { ChipSelector } from "../components/ChipSelector";
import { PlanCard } from "../components/PlanCard";
import { SectionHeader } from "../components/SectionHeader";

function formatTripDates(startDate, endDate) {
  const start = new Date(`${startDate}T12:00:00Z`);
  const end = new Date(`${endDate}T12:00:00Z`);

  return `${start.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })} - ${end.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })}`;
}

function TripListCard({ tripRecord, onOpenTrip }) {
  return (
    <article className="card trip-list-card">
      <div className="swap-topline">
        <span className="pill">{tripRecord.status === "past" ? "Past trip" : "Upcoming trip"}</span>
        <span className="tag">{tripRecord.trip.city}</span>
      </div>
      <h3>{tripRecord.trip.label}</h3>
      <p className="subtitle">{formatTripDates(tripRecord.trip.startDate, tripRecord.trip.endDate)}</p>
      <p className="trip-supporting-copy">
        {tripRecord.detailActions.length} dining actions • {tripRecord.opportunities.length} trip
        {" "}
        opportunities
      </p>
      <p>{tripRecord.summary}</p>
      <button className="primary-button" onClick={() => onOpenTrip(tripRecord.trip.id)} type="button">
        View Trip
      </button>
    </article>
  );
}

function TripActionCard({ action, onAddToCalendar }) {
  const isBooked = action.status === "booked";

  return (
    <article className={`reservation-item ${action.status}`}>
      <div className="reservation-topline">
        <strong>{action.name}</strong>
        <span className="pill">{isBooked ? "Booked" : action.status}</span>
      </div>
      <p>
        {action.meal} • {action.cuisine} • {action.neighborhood}
      </p>
      <p className="reservation-supporting-copy">
        {action.bookingPlatform} • {action.executionMode.replaceAll("_", " ")}
      </p>
      <div className="reservation-meta">
        <div className="meta-item">
          <span className="tag">Time</span>
          <strong>{action.selectedTime ?? action.preferredTime}</strong>
        </div>
        <div className="meta-item">
          <span className="tag">Availability</span>
          <strong>{action.availabilityWindow}</strong>
        </div>
      </div>
      <div className="why-picked compact-why">
        <span className="tag">Why this mattered</span>
        <p>{action.whyPicked}</p>
      </div>
      {isBooked ? (
        <div className="reservation-actions">
          <button className="swap-button" onClick={() => onAddToCalendar(action.id)} type="button">
            Add to Calendar
          </button>
          <span className="tag">{action.confirmationCode ?? "Pending confirmation"}</span>
        </div>
      ) : null}
    </article>
  );
}

function TripDetailScreen({
  tripRecord,
  onBack,
  onBook,
  onSwap,
  onSkip,
  onAddToCalendar,
}) {
  const suggestedActions = tripRecord.detailActions.filter((action) => action.status === "suggested");
  const committedActions = tripRecord.detailActions.filter((action) => action.status !== "suggested");

  return (
    <section className="screen active">
      <SectionHeader
        kicker="7. Trips"
        title={tripRecord.trip.label}
        action={
          <button className="ghost-button" onClick={onBack} type="button">
            Back to trips
          </button>
        }
      />

      <div className="card trip-summary-card">
        <div className="swap-topline">
          <span className="pill">{tripRecord.trip.city}</span>
          <span className="tag">{tripRecord.status === "past" ? "Archive" : "Active planning"}</span>
        </div>
        <h3>{formatTripDates(tripRecord.trip.startDate, tripRecord.trip.endDate)}</h3>
        <p className="subtitle">{tripRecord.summary}</p>
        <p>{tripRecord.trip.notes}</p>
      </div>

      <div className="card trip-preferences-card">
        <SectionHeader kicker="Trip Preferences" title="Trip-specific taste" compact />
        <div className="meta-grid">
          <div className="meta-item">
            <span className="tag">Dinner cadence</span>
            <strong>{tripRecord.resolvedPreferences.diningSchedule.dinner.cadence.replaceAll("_", " ")}</strong>
          </div>
          <div className="meta-item">
            <span className="tag">Brunch cadence</span>
            <strong>{tripRecord.resolvedPreferences.diningSchedule.brunch.cadence.replaceAll("_", " ")}</strong>
          </div>
          <div className="meta-item">
            <span className="tag">Dinner target</span>
            <strong>{tripRecord.resolvedPreferences.preferredTimes.dinner}</strong>
          </div>
          <div className="meta-item">
            <span className="tag">Brunch target</span>
            <strong>{tripRecord.resolvedPreferences.preferredTimes.brunch}</strong>
          </div>
          <div className="meta-item">
            <span className="tag">Discovery tilt</span>
            <strong>{tripRecord.resolvedPreferences.discoveryPreference}</strong>
          </div>
          <div className="meta-item">
            <span className="tag">Primary areas</span>
            <strong>{tripRecord.trip.primaryNeighborhoods.join(" • ")}</strong>
          </div>
        </div>
        <div className="reason-list">
          {tripRecord.resolvedPreferences.cuisinePreferences.slice(0, 3).map((preference) => (
            <div className="reason-chip" key={`${tripRecord.trip.id}-${preference.cuisine}`}>
              {preference.cuisine}
            </div>
          ))}
        </div>
      </div>

      <div className="card opportunity-stack">
        <SectionHeader kicker="Trip Opportunities" title="Moments worth acting on" compact />
        {tripRecord.opportunities.map((opportunity) => (
          <article className="opportunity-item" key={opportunity.id}>
            <div className="swap-topline">
              <span className="pill">Opportunity</span>
              <span className="tag">{Math.round(opportunity.boost * 100)} signal</span>
            </div>
            <strong className="opportunity-title">{opportunity.title}</strong>
            <p>{opportunity.summary}</p>
          </article>
        ))}
      </div>

      {suggestedActions.length ? (
        <div className="plan-grid">
          {suggestedActions.map((action) => (
            <PlanCard
              key={action.id}
              plan={action}
              onBook={onBook}
              onSwap={onSwap}
              onSkip={onSkip}
            />
          ))}
        </div>
      ) : null}

      {committedActions.length ? (
        <div className="card ledger-card">
          <SectionHeader kicker="Trip Dining Actions" title="Booked and completed" compact />
          <div className="ledger-list">
            {committedActions.map((action) => (
              <TripActionCard
                key={action.id}
                action={action}
                onAddToCalendar={onAddToCalendar}
              />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function TripsScreen({
  tripDraft,
  tripDateOptions,
  tripDestinationOptions,
  tripSupported,
  upcomingTrips,
  pastTrips,
  selectedTripRecord,
  onDraftChange,
  onCreateTrip,
  onOpenTrip,
  onCloseTripDetail,
  onBook,
  onSwap,
  onSkip,
  onAddToCalendar,
}) {
  if (selectedTripRecord) {
    return (
      <TripDetailScreen
        tripRecord={selectedTripRecord}
        onBack={onCloseTripDetail}
        onBook={onBook}
        onSwap={onSwap}
        onSkip={onSkip}
        onAddToCalendar={onAddToCalendar}
      />
    );
  }

  return (
    <section className="screen active">
      <SectionHeader kicker="7. Trips" title="Trips" />

      <form
        className="card trip-form"
        onSubmit={(event) => {
          event.preventDefault();
          onCreateTrip();
        }}
      >
        <label>
          Destination
          <select
            value={tripDraft.destination}
            onChange={(event) => onDraftChange("destination", event.target.value)}
          >
            {tripDestinationOptions.map((destination) => (
              <option key={destination} value={destination}>
                {destination}
              </option>
            ))}
          </select>
        </label>

        <label>
          Arrival
          <input
            type="date"
            value={tripDraft.startDate}
            onChange={(event) => onDraftChange("startDate", event.target.value)}
          />
        </label>

        <label>
          Departure
          <input
            type="date"
            value={tripDraft.endDate}
            onChange={(event) => onDraftChange("endDate", event.target.value)}
          />
        </label>

        <label>
          Dinner schedule
          <select
            value={tripDraft.dinnerCadence}
            onChange={(event) => onDraftChange("dinnerCadence", event.target.value)}
          >
            <option value="every_night">Dinners every night</option>
            <option value="selected_dates">Selected nights</option>
            <option value="concierge_suggested">Let Booked suggest</option>
          </select>
        </label>

        {tripDraft.dinnerCadence === "selected_dates" ? (
          <label>
            Dinner nights
            <ChipSelector
              options={tripDateOptions}
              selectedItems={tripDraft.selectedDinnerDates}
              onToggle={(option) => {
                const nextDates = tripDraft.selectedDinnerDates.includes(option)
                  ? tripDraft.selectedDinnerDates.filter((date) => date !== option)
                  : [...tripDraft.selectedDinnerDates, option];
                onDraftChange("selectedDinnerDates", nextDates);
              }}
            />
          </label>
        ) : null}

        <label>
          Brunch schedule
          <select
            value={tripDraft.brunchCadence}
            onChange={(event) => onDraftChange("brunchCadence", event.target.value)}
          >
            <option value="weekend_mornings">Brunch on weekend mornings</option>
            <option value="selected_dates">Selected brunch dates</option>
            <option value="skip">Skip brunch</option>
          </select>
        </label>

        {tripDraft.brunchCadence === "selected_dates" ? (
          <label>
            Brunch dates
            <ChipSelector
              options={tripDateOptions}
              selectedItems={tripDraft.selectedBrunchDates}
              onToggle={(option) => {
                const nextDates = tripDraft.selectedBrunchDates.includes(option)
                  ? tripDraft.selectedBrunchDates.filter((date) => date !== option)
                  : [...tripDraft.selectedBrunchDates, option];
                onDraftChange("selectedBrunchDates", nextDates);
              }}
            />
          </label>
        ) : null}

        <button className="primary-button" type="submit">
          Add Trip
        </button>

        {!tripSupported ? (
          <p className="empty-state">
            This mock build currently supports curated trip planning for the seeded destinations in the
            picker above.
          </p>
        ) : null}
      </form>

      <div className="screen-split-grid">
        <div className="trip-group">
          <SectionHeader
            kicker="Upcoming"
            title="Upcoming trips"
            compact
            aside={<span className="live-pill">{upcomingTrips.length} active</span>}
          />
          <div className="trip-list-grid">
            {upcomingTrips.map((tripRecord) => (
              <TripListCard
                key={tripRecord.trip.id}
                tripRecord={tripRecord}
                onOpenTrip={onOpenTrip}
              />
            ))}
          </div>
        </div>

        <div className="trip-group">
          <SectionHeader
            kicker="Past"
            title="Past trips"
            compact
            aside={<span className="live-pill">{pastTrips.length} archived</span>}
          />
          <div className="trip-list-grid">
            {pastTrips.map((tripRecord) => (
              <TripListCard
                key={tripRecord.trip.id}
                tripRecord={tripRecord}
                onOpenTrip={onOpenTrip}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
