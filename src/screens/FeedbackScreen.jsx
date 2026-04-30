import React, { useState } from "react";
import { SectionHeader } from "../components/SectionHeader";
import { ChipSelector } from "../components/ChipSelector";
import { appName } from "../lib/brand";

export function FeedbackScreen({
  moods,
  entries,
  selectedMood,
  onMoodChange,
  onSubmit,
}) {
  const [notes, setNotes] = useState("");

  return (
    <section className="screen active">
      <SectionHeader kicker="6. Feedback" title={`Help ${appName} learn your taste`} />

      <form
        className="card feedback-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(notes);
          setNotes("");
        }}
      >
        <label>
          Last plan feeling
          <ChipSelector
            options={moods}
            selectedItems={[selectedMood]}
            onToggle={onMoodChange}
          />
        </label>

        <label>
          Notes
          <textarea
            rows="5"
            placeholder="Example: Loved the Montrose pick, but I want slightly later dinner times on Thursdays."
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </label>

        <button className="primary-button" type="submit">
          Submit feedback
        </button>
      </form>

      <div className="card feedback-log">
        <SectionHeader kicker="Recent Input" title="Feedback queue" compact />
        <div className="feedback-entries">
          {entries.map((entry, index) => (
            <article className="feedback-entry" key={`${entry.timestamp}-${index}`}>
              <strong>{entry.mood}</strong>
              <p>{entry.notes}</p>
              <span className="tag">{entry.timestamp}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
