# Project Requirements

## Current Scope

This repository is scoped to a **clinician-facing educational prototype** for menopause-related screening, case review, and workflow discussion.

The prototype must:
- use **synthetic cases only**
- remain **clinician-facing only**
- present **discussion prompts and educational content**, not treatment advice
- show **PHQ-9 item 9 crisis escalation guidance prominently**
- label all genomics content as **exploratory only** and **not for medical decision-making**

## Intended Use

The prototype demonstrates how a clinician could review a structured synthetic case that includes:
- menopause symptom summaries
- PHQ-9 results
- relevant history for discussion
- educational content boundaries
- an exploratory genomics display with fixed disclaimers

## Explicit Non-Goals

The prototype must not:
- accept or process real patient data
- offer a patient portal or patient login
- accept consumer DNA uploads
- parse raw genomics files
- generate treatment, dosing, titration, or protocol outputs
- estimate cardiovascular, thromboembolic, cancer, or medication-response risk
- automate diagnosis, triage, or care decisions

## Week 1 Deliverables

- [intended-use.md](/home/seraphina-moon/projects/womens-health-prototype/docs/intended-use.md)
- [synthetic-data-schema.json](/home/seraphina-moon/projects/womens-health-prototype/docs/synthetic-data-schema.json)
- [crisis-escalation-copy.md](/home/seraphina-moon/projects/womens-health-prototype/docs/crisis-escalation-copy.md)
- [educational-content-boundaries.md](/home/seraphina-moon/projects/womens-health-prototype/docs/educational-content-boundaries.md)
- [disclaimers.md](/home/seraphina-moon/projects/womens-health-prototype/docs/disclaimers.md)
- [clinician-interface-wireframes.md](/home/seraphina-moon/projects/womens-health-prototype/wireframes/clinician-interface-wireframes.md)
- [clerk-workflow.md](/home/seraphina-moon/projects/womens-health-prototype/wireframes/clerk-workflow.md)
- [synthetic_cases.json](/home/seraphina-moon/projects/womens-health-prototype/src/data/synthetic_cases.json)

## Safety Gates

- No real patient data handling anywhere in the system.
- No treatment or dosing recommendations in UI, data schema, or summaries.
- No patient-facing workflow.
- PHQ-9 item 9 escalation interrupts the routine review flow.
- Genomics content remains visual and exploratory only.
