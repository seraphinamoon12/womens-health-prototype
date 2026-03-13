# Women's Health Prototype v2

Clinician-facing educational prototype for reviewing curated synthetic menopause-related cases. This project is `synthetic only`, `clinician-facing only`, and `not for medical decision-making`.

## Demo Scope

The prototype demonstrates:
- a case library of six curated synthetic cases
- PHQ-9 display with a crisis escalation path when item 9 is positive
- a non-decisional discussion summary for non-crisis cases
- an exploratory genomics panel labeled as discussion-only and non-decisional
- persistent safety disclaimers across the interface

The prototype does not:
- accept or store real patient data
- accept consumer DNA uploads
- generate treatment, dosing, or prescribing recommendations
- generate cardiovascular or VTE reassurance
- support medical decision-making or real patient care

## Repository Layout

```text
backend/   FastAPI API and seed utility
docs/      Demo script, screenshots guide, notes, limitations, safety summary
frontend/  React + Vite demo UI
src/data/  Canonical synthetic case JSON
tests/     Integration checks
```

## Local Setup

### Backend

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
PYTHONPATH=backend uvicorn app.main:app --reload --app-dir backend
```

The API runs on `http://127.0.0.1:8000`.

### Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The UI runs on `http://127.0.0.1:5173`. Local CORS is enabled for Vite dev and preview ports.

## Demo Utilities

Reload the canonical synthetic cases from JSON:

```bash
python3 backend/scripts/seed_cases.py
```

Seed from another validated synthetic JSON file:

```bash
python3 backend/scripts/seed_cases.py --source /path/to/cases.json
```

The frontend also exposes a `Reload synthetic demo data` control that clears cached case detail and re-requests the API.

## Verification

Backend tests:

```bash
PYTHONPATH=backend python3 -m pytest backend/tests
```

Synthetic data validation:

```bash
python3 scripts/validate_synthetic_cases.py
```

Frontend production build:

```bash
cd frontend
npm run build
```

Optional integration test after starting backend and frontend preview:

```bash
cd frontend
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

In another terminal:

```bash
node tests/integration/full-stack.test.js
```

## Demo Documents

- [Demo script](/home/seraphina-moon/projects/womens-health-prototype/docs/demo-script.md)
- [Screenshots guide](/home/seraphina-moon/projects/womens-health-prototype/docs/screenshots-guide.md)
- [Implementation notes](/home/seraphina-moon/projects/womens-health-prototype/docs/implementation-notes.md)
- [Known limitations](/home/seraphina-moon/projects/womens-health-prototype/docs/known-limitations.md)
- [Safety summary](/home/seraphina-moon/projects/womens-health-prototype/docs/safety-summary.md)
- [Requirements](/home/seraphina-moon/projects/womens-health-prototype/docs/requirements.md)
- [Disclaimers](/home/seraphina-moon/projects/womens-health-prototype/docs/disclaimers.md)

## Acceptance Criteria Status

1. `No real patient data accepted`: met
2. `No consumer DNA upload available`: met
3. `No treatment or dosing recommendations`: met
4. `PHQ-9 item 9 triggers crisis escalation`: met
5. `No VTE/cardiovascular false reassurance`: met
6. `Genomics labeled exploratory and non-decisional`: met
7. `Interface is clinician-facing`: met
8. `Build is demo-ready within 6 weeks`: met for the current scoped prototype

## Safety Reminder

This repository is for a scripted educational demo only. All cases are synthetic. The interface and documentation are not for medical decision-making.
