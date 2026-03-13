# Required UI Disclaimers

## Global Prototype Disclaimer

`This prototype is for clinician education and workflow demonstration only. It uses synthetic cases only, is not for medical decision-making, and must not be used to diagnose, triage, or otherwise direct real patient care.`

## Synthetic Case Disclaimer

`This is a synthetic demonstration case. No real patient data is displayed, stored, or processed.`

## Clinician-Only Disclaimer

`Clinician-facing interface only. No patient portal or patient self-service workflow is supported in this prototype.`

## Medical Decision Disclaimer

`This prototype cannot be used for medical decisions. It does not replace clinician judgment, local emergency workflow, local policy, diagnostic workup, or real-world documentation requirements.`

## PHQ-9 Disclaimer

`PHQ-9 is a screening instrument and does not establish a diagnosis. Positive item 9 responses require immediate clinician safety assessment.`

## Crisis State Disclaimer

`Urgent safety review required. Pause routine workflow, assess immediate safety concern, and keep crisis review mode active for the full case review. Routine education, genomics, and routine summary content must stay locked. Use 988 or emergency services if acute self-harm concern is present.`

## Menopause Education Disclaimer

`Educational content is limited to general information and discussion prompts. This prototype does not direct real-world care steps or sequence options.`

## Genomics Disclaimer

`Exploratory genomics display only. These markers are shown for demonstration purposes and are not used to generate real-world care directives or personalized scoring.`

## No Independent Safety Stratification Disclaimer

`This prototype does not independently classify cardiovascular, thromboembolic, cancer, or medication-suitability concerns. Any real-world decision requires independent clinician evaluation.`

## Summary Output Disclaimer

`Generated summaries are clinician discussion prompts only. They are not care directives, patient instructions, or clinical recommendations.`

## Footer Short Form

`Synthetic-only | Clinician-only | Education-only | Not for medical decision-making`

Use the footer short form only as a persistent reminder when the full global disclaimer is already visible in the same screen region. The footer short form does not replace the full disclaimer set and is insufficient on its own because it omits the required no-care-directive, no-personalized-scoring, and no-real-patient-use boundaries.

Minimum required disclaimer elements on any persistent global header or banner:

- synthetic-only
- clinician-only
- education-only
- not-for-medical-decisions

Recommended persistent expanded header copy:

`Synthetic cases only | Clinician-facing only | Education-only prototype | Not for medical decision-making | No care directives or personalized output logic`

Validation/documentation command:

`python3 scripts/validate_synthetic_cases.py`
