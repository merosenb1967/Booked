import React from "react";

export function SectionHeader({ kicker, title, action, compact = false, aside = null }) {
  return (
    <div className={`section-heading ${compact ? "compact" : ""}`}>
      <div className="section-heading-copy">
        <p className="section-kicker">{kicker}</p>
        <h2>{title}</h2>
      </div>
      <div className="section-heading-side">
        {action}
        {!action && aside}
      </div>
    </div>
  );
}
