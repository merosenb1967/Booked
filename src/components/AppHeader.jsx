import React from "react";
import { appName, appTagline, logoPath } from "../lib/brand";

export function AppHeader({ title, onHome }) {
  return (
    <header className="app-header">
      <button
        aria-label={`Go to ${appName} home`}
        className="brand-button"
        onClick={onHome}
        type="button"
      >
        <span className="brand-mark">
          <img
            alt={`${appName} logo`}
            className="brand-logo"
            height="56"
            loading="eager"
            src={logoPath}
            width="78"
          />
        </span>

        <span className="brand-meta">
          <span className="brand-name">{appName}</span>
          <span className="brand-tagline">{appTagline}</span>
        </span>
      </button>

      {title ? (
        <div className="header-context" aria-label="Current screen">
          <span className="header-context-label">Current view</span>
          <strong>{title}</strong>
        </div>
      ) : null}
    </header>
  );
}
