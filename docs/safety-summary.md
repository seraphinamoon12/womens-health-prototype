# Safety Summary

This project is a `synthetic-only`, `clinician-facing`, `education-only` prototype and is `not for medical decision-making`.

## Core Safety Controls

1. No real patient data is accepted through the UI or API.
2. No consumer DNA upload or parsing workflow is present.
3. No treatment, dosing, prescribing, or contraindication recommendations are generated.
4. PHQ-9 item 9 positivity triggers a crisis workflow and suppresses routine content.
5. The interface does not provide cardiovascular or VTE reassurance.
6. Genomics is labeled exploratory only and does not drive decision logic.
7. Safety disclaimers are persistent in the header, modal, footer, and detail views.
8. The interface is clearly clinician-facing and blocks patient self-service framing.

## Acceptance Criteria Check

- `No real patient data accepted`: met
- `No consumer DNA upload available`: met
- `No treatment or dosing recommendations`: met
- `PHQ-9 item 9 triggers crisis escalation`: met
- `No VTE/cardiovascular false reassurance`: met
- `Genomics labeled exploratory and non-decisional`: met
- `Interface is clinician-facing`: met
- `Build is demo-ready within 6 weeks`: met for the scoped educational demo

## Demo Guardrails

- Use only the curated synthetic cases in `src/data/synthetic_cases.json`.
- Keep the safety modal, header chips, and footer disclaimers visible during demos.
- Present `CASE-004` as the crisis-state proof point.
- Do not describe the prototype as diagnostic, prescriptive, or patient-facing.
