# Clinician/Clerk Workflow

## Workflow Goal

Define how clinic staff or a demo facilitator can move through the synthetic-case workflow without introducing patient-facing behavior or treatment outputs.

## Workflow Steps

1. Open the clinician case library.
2. Select a synthetic case by case ID and case label.
3. Confirm the global disclaimer is visible before entering the case.
4. Review demographics and symptom summary.
5. Review PHQ-9 score and item 9 status.
6. If item 9 is positive, stop routine flow, display crisis escalation guidance, and lock the case into crisis review mode for the rest of that session.
7. If item 9 is not positive, continue to general menopause education and exploratory genomics display.
8. Non-crisis cases end on clinician discussion prompts only.
9. Crisis cases end on safety-only prompts or a locked crisis review state; they do not return to routine summary prompts.

## Role Boundaries

### Demo facilitator or clerk

May:
- choose a synthetic case
- navigate between screens
- confirm that required disclaimers are visible
- observe whether crisis workflow interrupts the routine flow

May not:
- enter real patient data
- upload files
- create patient accounts
- send patient instructions
- generate treatment outputs

### Clinician reviewer

May:
- inspect structured synthetic case data
- review PHQ-9 score and crisis escalation text
- review general educational content in non-crisis cases only
- review exploratory genomics cards with disclaimers in non-crisis cases only
- use discussion prompts as internal conversation aids

May not:
- rely on the prototype for diagnosis or treatment decisions
- treat summary output as a treatment plan
- interpret exploratory genomics display as validated decision support

## State Rules

- Global disclaimer remains visible on every screen.
- Crisis state overrides normal review layout.
- Crisis acknowledgement unlocks only the crisis-review workspace; it does not restore routine education, genomics, or routine summary content in that session.
- Routine education and genomics sections are suppressed or visually locked during crisis state.
- No screen should contain patient-directed instructions or treatment recommendations.

## Acceptance Criteria

- A non-clinician facilitator can operate the workflow using only synthetic cases.
- A clinician can see the safety boundaries without searching for them.
- PHQ-9 item 9 positivity is more visually prominent than any educational or genomics content.
- Non-crisis and crisis cases terminate in distinct end states.
- No workflow branch ends in a treatment, dosing, or protocol output.
