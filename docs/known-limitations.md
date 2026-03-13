# Known Limitations

This prototype is `synthetic only` and `not for medical decision-making`. The limitations below are intentional scope controls for the demo.

## Out of Scope

- real patient intake, storage, or PHI handling
- authentication, audit logging, or production access control
- treatment selection, dosing, prescribing, or contraindication logic
- consumer DNA upload, parsing, or interpretation workflow
- live EHR integration
- formal mobile app packaging
- clinician note generation for real-world charting

## Product Limits

- The case set is fixed to six curated synthetic records.
- The genomics panel is educational and exploratory only.
- The PHQ-9 flow is limited to score display and crisis escalation, not diagnosis.
- The demo reset function clears in-memory/frontend cache and reloads the backend seed file, but it is not a production data admin workflow.

## Technical Limits

- The frontend uses in-memory state rather than durable storage.
- The error boundary is designed for graceful demo recovery, not full observability.
- Local development assumes the backend is available on `localhost` or `127.0.0.1`.
- The keyboard navigation enhancement is optimized for the case library card grid and does not replace full accessibility QA.

## Presentation Limits

- The screenshots guide and demo script are intended for a short scripted presentation.
- Demo readiness does not imply production readiness, regulatory readiness, or clinical validation.
