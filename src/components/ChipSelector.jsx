import React from "react";

export function ChipSelector({ options, selectedItems, onToggle }) {
  return (
    <div className="chip-row">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={`chip ${selectedItems.includes(option) ? "selected" : ""}`}
          onClick={() => onToggle(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
