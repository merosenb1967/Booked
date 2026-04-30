import React from "react";
import { SectionHeader } from "../components/SectionHeader";
import { appName } from "../lib/brand";

export function SourcesScreen({ sources, selectedSourceIds, modeLabel, onToggleSource }) {
  return (
    <section className="screen active">
      <SectionHeader kicker="8. Dine With" title="Source Preferences" />

      <div className="card">
        <div className="swap-topline">
          <span className="pill">{appName} adapts</span>
          <span className="tag">{selectedSourceIds.length} active sources</span>
        </div>
        <p className="subtitle">
          The same product shifts its editorial weighting by persona and source selection. Current mode:
          {" "}
          {modeLabel}.
        </p>
      </div>

      <div className="source-grid">
        {sources.map((source) => {
          const isSelected = selectedSourceIds.includes(source.id);

          return (
            <article
              className={`card source-card ${isSelected ? "selected" : ""}`}
              key={source.id}
            >
              <div className="swap-topline">
                <span className="pill">{source.publisher}</span>
                <span className="tag">{Math.round(source.credibility * 100)} credibility</span>
              </div>
              <h3>{source.name}</h3>
              <p className="subtitle">
                {source.region} • {source.dineWithSupported ? "Dine With-ready" : "Editorial signal"}
              </p>
              <button
                className={isSelected ? "primary-button" : "swap-button"}
                onClick={() => onToggleSource(source.id)}
                type="button"
              >
                {isSelected ? `Selected for ${appName}` : "Use This Source"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
