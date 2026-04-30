import React from "react";

const items = [
  { id: "home", label: "Plan" },
  { id: "opportunities", label: "Opps" },
  { id: "trips", label: "Trips" },
  { id: "upcoming", label: "Upcoming" },
  { id: "preferences", label: "Taste" },
  { id: "sources", label: "Sources" },
  { id: "feedback", label: "Feedback" },
];

export function BottomNav({ activeScreen, onNavigate }) {
  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      {items.map((item) => (
        <button
          key={item.id}
          className={`nav-item ${activeScreen === item.id ? "active" : ""}`}
          onClick={() => onNavigate(item.id)}
          type="button"
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
