# Intended Use and Non-Goals

## Intended Use

This prototype is a **clinician-facing educational and workflow demonstration** for reviewing **synthetic menopause-related cases**. It is intended to show how a clinician might:
- review structured symptom and history summaries
- view PHQ-9 responses and total score
- see a prominent crisis escalation state when PHQ-9 item 9 is positive
- review general educational content categories
- view an exploratory genomics panel that is clearly marked as non-decisional
- generate discussion prompts for clinician review

The prototype is for:
- internal workflow demonstration
- user experience exploration
- clinician feedback on information layout
- safety review of a non-clinical prototype

## Intended Users

- licensed clinicians
- supervised clinical staff participating in workflow review
- internal product, design, and safety stakeholders

## Non-Goals

This prototype is not intended to:
- diagnose depression, suicidality, menopause stage, or any other condition
- recommend treatment, dosing, titration, or sequencing
- rank interventions or suggest a preferred therapy
- determine contraindications or medication suitability
- predict response to hormone therapy, antidepressants, or non-hormonal therapies
- estimate cardiovascular, thromboembolic, oncologic, or psychiatric risk
- parse consumer DNA files or accept uploaded genomic data
- display real patient information or support operational patient care
- generate patient handouts, patient reports, or patient-facing instructions

## Safety Positioning

The prototype must be presented as:
- synthetic-data only
- clinician-facing only
- exploratory and educational only
- not for medical decision-making

## Required Product Constraints

- No real patient data entry, import, storage, or transmission.
- No patient login, patient portal, or patient self-service workflow.
- No treatment or dosing recommendations in copy, data schema, or UI.
- PHQ-9 item 9 must trigger a high-visibility escalation state.
- Any genomics display must include an "exploratory only" disclaimer and must not feed decision logic.

## Success Criteria for Week 1

Week 1 is complete when the repository contains:
- explicit intended use documentation
- explicit non-goals
- curated synthetic schema and seed cases
- crisis workflow copy for PHQ-9 item 9
- educational content limits
- required disclaimers
- clinician-facing wireframes
- active project docs aligned to clinician-only scope
