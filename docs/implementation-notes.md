# Implementation Notes

This prototype is a `React + Vite` frontend backed by a `FastAPI` API serving `synthetic-only` case data from a JSON seed file. It is a clinician-facing educational demo and is `not for medical decision-making`.

## Architecture Summary

- `backend/app/api/cases.py`
  - loads and validates the synthetic case file
  - computes PHQ-9 state
  - derives crisis workflow state from item 9 positivity
  - suppresses routine content for crisis cases
  - exposes a demo reload endpoint for cache reset
- `backend/app/services/phq9.py`
  - recomputes PHQ-9 score and severity from item responses
- `backend/app/services/crisis.py`
  - enforces urgent workflow when PHQ-9 item 9 is positive
- `frontend/src/context/CaseContext.jsx`
  - centralizes case loading, detail caching, retry behavior, and demo refresh
- `frontend/src/components`
  - renders the case library, case detail, crisis banner, PHQ-9 display, genomics panel, disclaimer surfaces, and reset control

## Week 6 Hardening

- Added loading skeletons for library and detail fetches.
- Added a React error boundary for graceful demo recovery.
- Added a route fade transition to smooth navigation between case list and case detail.
- Added keyboard navigation support for case cards with arrow, Home, and End keys.
- Added a global reset control to reload synthetic demo data and clear cached detail state.
- Added a backend reload endpoint plus a local seed script for reloading validated synthetic JSON.
- Preserved the crisis lockout so routine education and genomics do not appear for `CASE-004`.

## Data Flow

1. The backend loads `src/data/synthetic_cases.json`.
2. Cases are validated against the Pydantic schema.
3. The list endpoint returns case summaries plus computed PHQ-9 and crisis state.
4. The detail endpoint returns either:
   - full non-crisis content, or
   - a crisis-only payload with urgent actions
5. The frontend caches case detail in memory until the demo reset control is used.

## Demo Reset Behavior

- `frontend/src/components/ResetDemo.jsx` calls `POST /cases/reload`.
- The backend clears its LRU cache and reloads the canonical synthetic JSON.
- The frontend clears cached detail, refreshes summaries, and re-requests the updated case list.

## Safety Boundaries

- no real patient data intake
- no consumer DNA upload
- no dosing, prescribing, or treatment recommendations
- no cardiovascular or VTE reassurance output
- genomics display remains exploratory and non-decisional
- PHQ-9 item 9 forces a crisis escalation state
