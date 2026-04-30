# Booked project guidance

This project is a mobile-first web prototype for a personal dining concierge.

Goals:
- Prioritize UX clarity and trust
- Show plans first, control when needed
- Keep the code simple, modular, and easy to extend

Core product behaviors:
- Recommend dinners and brunches
- Explain why each choice was made
- Avoid restaurant repeats and cuisine repetition
- Support booking handoff, not full booking automation yet
- Prepare for future calendar integration
- Keep v1 centered on the Foodie persona while making persona support configuration-driven

Architecture direction:
- Treat recommendations and outcomes as generalized `DiningAction` records, not only reservations
- Use `ExecutionMode` to describe how an action should be fulfilled
- Use `PlanningContext` to separate home planning from future trip-based planning
- Support future editorial and concierge curation through `Source` and `VenueSourceMention`
- Represent persona presets such as Casual, Foodie, and VIP as configuration, not separate apps
- Support base preferences plus user and context-level overrides
- Keep the "Proven favorites ←→ New discoveries" preference as a planner input, not UI-only state

Coding guidance:
- Prefer small, focused components
- Keep planner logic isolated from UI
- Use typed interfaces for restaurant data, user preferences, and recommendations
- Keep domain types and configuration models explicit and readable
- Keep mocked integrations abstract so they can later be replaced with real services
- Optimize for readability over cleverness

Do not:
- Add real external integrations yet
- Over-engineer authentication or backend infrastructure
- Expand scope beyond the five core screens unless asked
- Let future-facing abstractions make the current v1 UX feel heavier or more complex
