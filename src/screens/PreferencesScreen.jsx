import React, { useEffect, useState } from "react";
import { SectionHeader } from "../components/SectionHeader";
import { ChipSelector } from "../components/ChipSelector";

const weeklyDinnerDayOptions = ["wednesday", "thursday", "friday", "saturday", "sunday"];
const monthlyBrunchDayOptions = ["saturday", "sunday"];

function toggleSelection(list, value) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function PreferencesScreen({
  cuisineOptions,
  neighborhoodOptions,
  preferences,
  personaOptions,
  selectedPersonaId,
  personaLabel,
  contextLabel,
  personaSummary,
  onSave,
}) {
  const [draft, setDraft] = useState(preferences);

  useEffect(() => {
    setDraft(preferences);
  }, [preferences]);

  return (
    <section className="screen active">
      <SectionHeader kicker="5. Preferences" title="Dining Preferences" />

      <div className="card persona-card">
        <div className="swap-topline">
          <span className="pill">Persona preset</span>
          <span className="tag">{contextLabel}</span>
        </div>
        <h3>{personaLabel}</h3>
        <p className="subtitle">
          {personaSummary}
        </p>
      </div>

      <form
        className="card preference-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(draft);
        }}
      >
        <label>
          Persona preset
          <div className="persona-toggle-group">
            {personaOptions.map((option) => (
              <button
                key={option.id}
                className={`chip-button ${draft.selectedPersonaId === option.id ? "active" : ""}`}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    selectedPersonaId: option.id,
                  }))
                }
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>
        </label>

        <label>
          Preferred cuisines
          <ChipSelector
            options={cuisineOptions}
            selectedItems={draft.cuisines}
            onToggle={(option) =>
              setDraft((current) => ({
                ...current,
                cuisines: toggleSelection(current.cuisines, option),
              }))
            }
          />
        </label>

        <label>
          Favorite neighborhoods
          <ChipSelector
            options={neighborhoodOptions}
            selectedItems={draft.neighborhoods}
            onToggle={(option) =>
              setDraft((current) => ({
                ...current,
                neighborhoods: toggleSelection(current.neighborhoods, option),
              }))
            }
          />
        </label>

        <label>
          Weekly dinner cadence
          <select
            value={draft.dinnerCount}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                dinnerCount: Number(event.target.value),
              }))
            }
          >
            <option value="1">1 dinner / week</option>
            <option value="2">2 dinners / week</option>
            <option value="3">3 dinners / week</option>
            <option value="4">4 dinners / week</option>
          </select>
        </label>

        <label>
          Dinner days
          <ChipSelector
            options={weeklyDinnerDayOptions}
            selectedItems={draft.dinnerDays}
            onToggle={(option) =>
              setDraft((current) => ({
                ...current,
                dinnerDays: toggleSelection(current.dinnerDays, option),
              }))
            }
          />
        </label>

        <label>
          Dinner time window
          <select
            value={draft.dinnerPreferredTimeWindow}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                dinnerPreferredTimeWindow: event.target.value,
                preferredDinnerTime: event.target.value.split(" - ")[0],
              }))
            }
          >
            <option value="6:30 PM - 8:00 PM">6:30 PM - 8:00 PM</option>
            <option value="7:00 PM - 8:30 PM">7:00 PM - 8:30 PM</option>
            <option value="7:30 PM - 9:00 PM">7:30 PM - 9:00 PM</option>
          </select>
        </label>

        <label>
          Monthly brunch cadence
          <select
            value={draft.brunchCount}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                brunchCount: Number(event.target.value),
              }))
            }
          >
            <option value="0">Skip brunch</option>
            <option value="1">1 brunch / month</option>
            <option value="2">2 brunches / month</option>
            <option value="3">3 brunches / month</option>
          </select>
        </label>

        <label>
          Brunch days
          <ChipSelector
            options={monthlyBrunchDayOptions}
            selectedItems={draft.brunchDays}
            onToggle={(option) =>
              setDraft((current) => ({
                ...current,
                brunchDays: toggleSelection(current.brunchDays, option),
              }))
            }
          />
        </label>

        <label>
          Brunch time window
          <select
            value={draft.brunchPreferredTimeWindow}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                brunchPreferredTimeWindow: event.target.value,
                preferredBrunchTime: event.target.value.split(" - ")[0],
              }))
            }
          >
            <option value="10:30 AM - 12:00 PM">10:30 AM - 12:00 PM</option>
            <option value="11:00 AM - 12:30 PM">11:00 AM - 12:30 PM</option>
            <option value="11:30 AM - 1:00 PM">11:30 AM - 1:00 PM</option>
          </select>
        </label>

        <label>
          Proven favorites &larr;&rarr; New discoveries
          <input
            type="range"
            min="0"
            max="100"
            value={draft.discoveryPreference}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                discoveryPreference: Number(event.target.value),
              }))
            }
          />
          <div className="slider-labels">
            <span>Proven favorites</span>
            <strong>{draft.discoveryPreference}</strong>
            <span>New discoveries</span>
          </div>
        </label>

        <button className="primary-button" type="submit">
          Save preferences
        </button>
      </form>

      <div className="card rules-card">
        <SectionHeader kicker="Rules Preview" title="Anti-repeat logic" compact />
        <ul className="rules-list">
          <li>No restaurant repeated within 90 days.</li>
          <li>No cuisine repeated from the last 3 bookings unless you allow an override.</li>
          <li>Saved cuisine, neighborhood, and price preferences shape the score.</li>
          <li>The discovery slider increases or reduces the novelty boost.</li>
        </ul>
      </div>
    </section>
  );
}
