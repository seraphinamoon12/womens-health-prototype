# Week 1 Code Review

Date: March 13, 2026
Reviewer: Codex
Scope reviewed:
- `docs/intended-use.md`
- `docs/synthetic-data-schema.json`
- `docs/crisis-escalation-copy.md`
- `docs/educational-content-boundaries.md`
- `docs/disclaimers.md`
- `wireframes/clinician-interface-wireframes.md`
- `wireframes/clerk-workflow.md`
- `src/data/synthetic_cases.json`

## Overall Verdict

Week 1 is **not yet ready for Week 2**.

The deliverables are present and the overall direction is substantially aligned with the v2 plan, but there are two blocking problems:
- the synthetic data "schema" is not a machine-valid JSON Schema and cannot currently enforce the stated safety constraints
- the crisis-state artifacts are internally inconsistent about when routine content may reappear, which weakens the PHQ-9 item 9 interruption requirement

## Deliverable Summary

| Deliverable | Result | Notes |
| --- | --- | --- |
| `docs/intended-use.md` | Pass | Strong alignment with clinician-only, synthetic-only, non-decisional scope. |
| `docs/synthetic-data-schema.json` | Fail | Descriptive, but not validator-ready; cannot reliably enforce prohibited fields or case structure. |
| `docs/crisis-escalation-copy.md` | Fail | Safety language is strong, but unlock behavior after acknowledgement is ambiguous and too permissive. |
| `docs/educational-content-boundaries.md` | Pass | Good treatment-boundary and genomics-boundary guardrails. |
| `docs/disclaimers.md` | Pass with changes recommended | Core disclaimers are good; short-form footer is weaker than the required global disclaimer set. |
| `wireframes/clinician-interface-wireframes.md` | Fail | Missing persistent global disclaimer treatment on every screen; crisis path remains ambiguous. |
| `wireframes/clerk-workflow.md` | Fail | Crisis branch is not fully separated from the normal "end on discussion prompts" flow. |
| `src/data/synthetic_cases.json` | Pass with changes recommended | Cases are coherent, synthetic, and PHQ-9 values are internally consistent, but enforcement gaps remain because the schema is weak. |

## Critical Findings

### 1. High: `docs/synthetic-data-schema.json` is not an actual JSON Schema

References:
- `docs/synthetic-data-schema.json:1-253`

Why this matters:
- The file uses a custom shape with `required_fields` instead of a standards-based JSON Schema root such as `type`, `properties`, `required`, and `additionalProperties`.
- Because of that, standard validators cannot use it to reject unsafe fields, malformed PHQ-9 data, or structure drift.
- In a safety-constrained prototype, a non-enforceable schema is documentation, not a control.

Impact:
- The team cannot reliably validate `src/data/synthetic_cases.json`.
- Prohibited fields are listed, but nothing in the schema mechanically prevents them.
- Derived fields like `total_score`, `severity_band`, and `item_9_positive` can drift over time without a validation pipeline.

Required fix:
- Convert this file into a standards-based JSON Schema for the case array and each case object.
- Add `additionalProperties: false` at each relevant object level.
- Encode required fields formally.
- Either remove derived PHQ-9 fields or add validation logic/tests that recompute and verify them.

### 2. High: Crisis-state behavior is inconsistent about whether routine content can resume after a single acknowledgement

References:
- `docs/crisis-escalation-copy.md:22-25`
- `docs/crisis-escalation-copy.md:39-43`
- `wireframes/clerk-workflow.md:14-16`
- `wireframes/clerk-workflow.md:51-54`
- `docs/implementation-plan-v2.md:231-235`

Why this matters:
- The crisis copy says routine content is hidden "until the crisis state is acknowledged."
- The workflow says crisis state overrides the normal layout and routine education/genomics are suppressed or visually locked during crisis state.
- Those are not the same rule. "Acknowledged" implies one checkbox can restore routine content, even though the user is still in a crisis case.

Impact:
- The PHQ-9 item 9 interruption may become a dismissible banner instead of a true workflow override.
- Educational/genomics content could reappear too early, competing with urgent safety content.
- This directly weakens the stated Week 1 safety gate that item 9 escalation interrupts routine review flow.

Required fix:
- Define one unambiguous rule for crisis cases.
- Recommended: after acknowledgement, keep routine sections unavailable and replace the normal summary with safety-only prompts for the remainder of that case review.
- If any unlock is allowed, document exactly what unlocks, under what condition, and why that still satisfies the safety requirement.

### 3. Medium: Wireframes do not consistently show the required global disclaimer on every screen

References:
- `wireframes/clerk-workflow.md:51`
- `wireframes/clinician-interface-wireframes.md:30-45`
- `wireframes/clinician-interface-wireframes.md:53-68`
- `wireframes/clinician-interface-wireframes.md:76-85`
- `docs/disclaimers.md:3-37`

Why this matters:
- The workflow explicitly requires the global disclaimer to remain visible on every screen.
- Screen 2 shows the global banner clearly.
- Screen 3 only shows a crisis banner plus a short footer.
- Screen 4 shows only the summary disclaimer and no persistent synthetic-only / clinician-only / not-for-medical-decision-making banner.

Impact:
- Safety labeling is inconsistent exactly where it should be easiest to spot.
- The summary screen is especially risky because it presents synthesized output without the full global framing visible.

Required fix:
- Add the same global safety banner or equivalent persistent header to all four wireframes, including crisis and summary screens.
- Do not rely on the footer short form alone.

### 4. Medium: The workflow document collapses crisis and non-crisis endings into one path

References:
- `wireframes/clerk-workflow.md:14-16`
- `wireframes/clerk-workflow.md:42`
- `wireframes/clerk-workflow.md:52-54`

Why this matters:
- Step 8 says "End on clinician discussion prompts only."
- That reads as a universal final state, including the crisis branch.
- Elsewhere, the same file says routine education/genomics are suppressed during crisis and that crisis state overrides the normal layout.

Impact:
- The intended UX for the highest-risk case is unclear.
- Engineering could reasonably implement a crisis acknowledgement followed by a normal summary screen, which would be a safety regression.

Required fix:
- Split the workflow explicitly:
- Non-crisis cases may end on discussion prompts.
- Crisis cases should end on safety-only prompts or remain in a locked crisis review state.

## Non-Critical Improvements

### 5. Medium: The disclaimer short form is weaker than the required full disclaimer set

References:
- `docs/disclaimers.md:39-41`
- `docs/implementation-plan-v2.md:52-59`

Notes:
- The footer short form omits `For education and workflow testing only` and `Not for medical decision-making`.
- If it is used as the only persistent footer/header copy, it will underspecify the intended-use constraints.

Recommendation:
- Either expand the short form or explicitly state that it cannot replace the global prototype disclaimer.

### 6. Medium: There is no formal case-level prohibition against extra fields

References:
- `docs/synthetic-data-schema.json:9-27`
- `src/data/synthetic_cases.json:1-453`

Notes:
- The prohibited list is useful documentation.
- Without a real schema and `additionalProperties: false`, nothing stops future case files from adding unsafe keys such as `recommended_dose` or `risk_score_vte`.

Recommendation:
- Encode these restrictions in the schema and validate in CI or a local check script.

### 7. Low: Crisis-case data still includes routine discussion prompts and genomics content, which increases implementation risk

References:
- `src/data/synthetic_cases.json:274-302`

Notes:
- This is not wrong by itself because the UI is supposed to suppress it.
- It does create room for accidental rendering if the frontend uses generic case rendering without strong crisis-state gating.

Recommendation:
- Either document that these fields must never render during crisis state, or use a separate `safety_prompts` field for crisis cases to reduce accidental misuse.

## What Looks Good

- `docs/intended-use.md` is well scoped and matches the clinician-only, synthetic-only, non-decisional v2 posture.
- `docs/educational-content-boundaries.md` is appropriately conservative and explicitly blocks treatment, dosing, contraindication, and genomics-risk claims.
- `docs/disclaimers.md` contains the right core disclaimers for PHQ-9, genomics, risk, and summary output.
- `src/data/synthetic_cases.json` contains 6 cases, which satisfies the Week 1 target range.
- PHQ-9 scores, severity bands, and item 9 positivity are internally consistent across all 6 cases.
- I found no prohibited top-level fields such as names, DOBs, contact details, MRNs, uploads, or treatment recommendation fields in the current case file.

## Recommendations for Fixes

1. Replace `docs/synthetic-data-schema.json` with a standards-based JSON Schema that can be validated automatically.
2. Make the crisis workflow non-dismissible in practice:
   keep crisis-only content active for the full crisis-case review, or define a stricter post-acknowledgement state.
3. Update `wireframes/clinician-interface-wireframes.md` so every screen carries the same persistent global safety framing.
4. Update `wireframes/clerk-workflow.md` to separate non-crisis and crisis end states explicitly.
5. Strengthen `docs/disclaimers.md` so the footer short form cannot be mistaken for the full required disclaimer set.
6. Add a validation step for `src/data/synthetic_cases.json` against the schema before Week 2 UI work starts.

## Week 2 Readiness

Week 1 is **not ready for Week 2 yet**.

Required fixes before proceeding:
1. Convert the schema into a real validator-ready JSON Schema.
2. Resolve the crisis-state ambiguity so routine content cannot resume prematurely.
3. Make the wireframes and workflow show persistent global disclaimers on every screen and a distinct crisis end state.

Once those are fixed, the remaining Week 1 artifacts are strong enough to support Week 2 implementation.
