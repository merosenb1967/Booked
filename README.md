# Booked Prototype

Booked is a mobile-first web prototype for a personal dining concierge. The app is designed to feel premium, minimal, and real even though booking and calendar integrations are still fully mocked.

The stack stays intentionally simple and easy to extend:

- `Vite` for local development
- `React` for UI composition and app state
- `TypeScript` for planner and domain models
- Plain `CSS` for styling

## Included screens

Booked currently includes these screens and flows:

1. Home / Dining Plan
2. Opportunities
3. Swap flow
4. Upcoming Reservations
5. Preferences
6. Feedback
7. Trips
8. Dine With source selection

## What the prototype does

- Supports three persona presets: `Casual`, `Foodie`, and `VIP`
- Includes three polished mock user states so the same Booked product adapts its recommendations, booking posture, and source weighting by persona
- Uses mock Houston data for home planning
- Uses mocked multi-trip data with seeded upcoming and past trips
- Supports dinner and brunch recommendations
- Includes Dine With source preferences for `Eater`, `Thrillist`, `Michelin`, and local editorial sources
- Includes a `Proven favorites ←→ New discoveries` preference control
- Includes configurable dining schedules for home and trip planning, with explicit dinner and brunch cadence
- Uses a planner that balances preferences, anti-repeat logic, novelty, quality, and source affinity
- Keeps booking handoff and calendar handoff mocked behind adapter-style modules
- Treats Booked as a reservation control center with mocked platform handoffs for booking, managing, and cancelling reservations
- Tracks local reservation metadata including platform, booking link, external reference, card-hold terms, cancellation deadline, fee risk, selected time, and party size

## Product feel

The UX is intentionally "plans first, control when needed":

- users land on curated dining plans, not settings
- meal slots are generated from schedule preferences first, then matched to venues
- booking is a lightweight handoff flow
- reservation management returns from a mocked platform handoff before updating Booked's local record
- reservation detail keeps key actions in one place: Manage, Cancel, Add to Calendar, and Refresh details
- swapping and opportunities stay close to the main plan
- preference controls are available, but do not overwhelm the primary experience

## Architecture

The app is built around a shared domain model instead of one-off screen logic.

Core concepts include:

- `User`
- `PersonaPreset`
- `BasePreferences`
- `PlanningContext`
- `Trip`
- `Venue`
- `Source`
- `VenueSourceMention`
- `DiningAction`
- `BookingPolicy`
- `Opportunity`
- `Alert`
- `VisitHistory`

Planner logic lives in [src/lib/diningPlanner.ts](/Users/mikerosenbaum/Documents/Codex/2026-04-20-create-a-mobile-first-web-prototype/src/lib/diningPlanner.ts) and UI orchestration lives in [src/hooks/useBookedApp.js](/Users/mikerosenbaum/Documents/Codex/2026-04-20-create-a-mobile-first-web-prototype/src/hooks/useBookedApp.js).

## Mock data

Home planning uses:

- Houston venues in [src/data/houstonRestaurants.ts](/Users/mikerosenbaum/Documents/Codex/2026-04-20-create-a-mobile-first-web-prototype/src/data/houstonRestaurants.ts)
- source seeds in [src/data/sources.ts](/Users/mikerosenbaum/Documents/Codex/2026-04-20-create-a-mobile-first-web-prototype/src/data/sources.ts)
- sample user, opportunities, alerts, and visit history in [src/data/sampleUser.ts](/Users/mikerosenbaum/Documents/Codex/2026-04-20-create-a-mobile-first-web-prototype/src/data/sampleUser.ts)

Trips uses:

- destination venue seeds in [src/data/tripVenues.ts](/Users/mikerosenbaum/Documents/Codex/2026-04-20-create-a-mobile-first-web-prototype/src/data/tripVenues.ts)
- trip records, opportunities, and trip-specific overrides in [src/data/trips.ts](/Users/mikerosenbaum/Documents/Codex/2026-04-20-create-a-mobile-first-web-prototype/src/data/trips.ts)

## Mock integrations

Booking and calendar are still mocked on purpose:

- booking adapters: [src/lib/bookingAdapters.ts](/Users/mikerosenbaum/Documents/Codex/2026-04-20-create-a-mobile-first-web-prototype/src/lib/bookingAdapters.ts)
- mock booking candidates: [src/lib/bookingMocks.ts](/Users/mikerosenbaum/Documents/Codex/2026-04-20-create-a-mobile-first-web-prototype/src/lib/bookingMocks.ts)
- mock calendar placeholder adapter: [src/lib/calendarAdapter.ts](/Users/mikerosenbaum/Documents/Codex/2026-04-20-create-a-mobile-first-web-prototype/src/lib/calendarAdapter.ts)

No real external integrations, auth flows, or backend services are included yet.
OpenTable and Resy reservation management/cancellation are represented as mocked handoff URLs, then Booked asks the user to confirm whether the platform action succeeded before changing the local reservation record.

Reservation management in this prototype works as follows:

- Booked shows candidate times and any mocked card-hold/cancellation terms before launching a platform handoff
- successful booking creates or updates only the local Booked reservation record
- Manage opens a mocked platform handoff, then asks the user to confirm changed date, time, and party size after returning
- Cancel opens a mocked platform handoff, then marks the local reservation as cancelled only after user confirmation
- Add to Calendar remains a placeholder, but managed reservation changes clear stale calendar placeholders so a future calendar integration can regenerate details

## Run locally

You need Node.js installed first. A current LTS release works well.

1. Install dependencies

```bash
npm install
```

2. Start the development server

```bash
npm run dev
```

3. Open the local Vite URL, usually [http://localhost:5173](http://localhost:5173)

## Test and build

Run unit tests:

```bash
npm test
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Notes

- Trips includes seeded `New York`, `Chicago`, and an archived `Austin` example, with new mocked trips creatable from the supported destination picker
- The Dine With source selector updates planner weighting, not a live feed
- Booking confirmation and Add to Calendar are placeholders intended for future integrations
