# Week 2 Backend Code Review

Date: March 13, 2026

Scope reviewed:
- `backend/app/main.py`
- `backend/app/api/cases.py`
- `backend/app/services/phq9.py`
- `backend/app/services/crisis.py`
- `backend/app/services/discussion.py`
- `backend/app/models/case.py`
- `backend/app/core/config.py`
- `backend/tests/test_phq9.py`
- `backend/tests/test_crisis.py`
- `backend/requirements.txt`

Reference context:
- `docs/implementation-plan-v2.md`
- `docs/intended-use.md`
- `docs/disclaimers.md`
- `src/data/synthetic_cases.json` as the payload source returned by the backend

## Findings

### 1. High: Crisis-case API payload still exposes routine genomics and non-urgent discussion content, which conflicts with the v2 safety workflow

Files:
- `backend/app/api/cases.py:43-54`
- `backend/app/services/discussion.py:17-31`
- `docs/implementation-plan-v2.md:231-236`
- `docs/disclaimers.md:25`

Why this matters:
- The v2 plan requires the system to stop normal summary flow when PHQ-9 item 9 is positive and keep routine education/genomics content locked during crisis review.
- `build_case_detail()` always returns `history_for_discussion` and `exploratory_genomics_panel`, even when `crisis_triggered=True`.
- The crisis `DiscussionSummary` text says genomics should be deprioritized, but the API still delivers the genomics panel in the same response. That makes the unsafe path easy for the frontend to render.

Impact:
- A Week 3 frontend can accidentally continue routine case rendering during a crisis case because the backend response shape does not enforce the crisis boundary.
- This is a safety design issue, not just a UI issue, because the API contract itself permits prohibited content exposure in the urgent state.

Recommendation:
- Change the crisis-detail response contract so routine content is omitted, null, or explicitly locked when `crisis_triggered=True`.
- At minimum, suppress `exploratory_genomics_panel` and any routine discussion content in crisis mode.
- Prefer a dedicated crisis response section that contains only escalation copy and allowed safety-context fields.

### 2. Medium: The tests are not runnable from the repository root without manually setting `PYTHONPATH`

Files:
- `backend/tests/test_phq9.py:1`
- `backend/tests/test_crisis.py:1`

Why this matters:
- The test modules import `app.services...`, but the repo is not packaged so `app` is not importable from the project root by default.
- Running `python3 -m pytest backend/tests/test_phq9.py backend/tests/test_crisis.py` fails with `ModuleNotFoundError: No module named 'app'`.
- The tests only pass when run with `PYTHONPATH=backend`.

Impact:
- CI and local developer setup are brittle.
- A passing test suite currently depends on undocumented environment manipulation.

Recommendation:
- Package the backend properly, or switch imports to a repo-stable pattern and configure pytest consistently.
- Add a documented test invocation and/or `pytest.ini` / editable install so tests pass without manual path hacks.

### 3. Medium: No API-level tests exist for endpoint behavior, response safety, or HTTP status handling

Files:
- `backend/tests/test_phq9.py`
- `backend/tests/test_crisis.py`
- `backend/app/api/cases.py:57-68`
- `backend/app/main.py:16-24`

Why this matters:
- Week 2 introduced actual endpoints, but the test suite only covers two pure functions.
- There is no test coverage for:
  - `/cases` response shape
  - `/cases/{case_id}` 404 handling
  - `/health`
  - crisis-case payload restrictions
  - synthetic case loading failures

Impact:
- The most important integration contract for Week 3 is currently unverified.
- The crisis-state safety behavior is especially vulnerable to regression because it is not tested at the API layer.

Recommendation:
- Add FastAPI `TestClient` tests for list/detail/health endpoints.
- Add a crisis-case endpoint test that asserts routine genomics content is not exposed once the response contract is corrected.
- Add a 404 test and a malformed-data failure-path test.

### 4. Medium: Case loading has no defensive error handling, so file/config/data issues will surface as generic 500s

Files:
- `backend/app/api/cases.py:15-20`
- `backend/app/core/config.py:10-12`
- `backend/app/main.py:22-23`

Why this matters:
- If the JSON file is missing, unreadable, malformed, or semantically invalid, the app will raise raw exceptions.
- `health_check()` also depends on `load_synthetic_cases()`, so the health endpoint is not resilient to data-source failures.

Impact:
- Operational debugging is harder.
- The health endpoint cannot distinguish “service is up” from “service plus data source are healthy.”

Recommendation:
- Catch file/JSON/model-validation errors when loading cases and convert them to controlled application errors.
- Decide whether `/health` should remain a shallow liveness probe or become a dependency-aware readiness probe, then implement accordingly.

### 5. Low: The case model accepts PHQ-9 metadata from JSON without validating consistency against the responses

Files:
- `backend/app/models/case.py:34-40`
- `backend/app/api/cases.py:24-25`
- `backend/app/api/cases.py:39-41`

Why this matters:
- `SyntheticCase.phq9` stores `responses`, `total_score`, `severity_band`, and `item_9_positive`.
- The API correctly recomputes PHQ-9 output from `responses`, which mitigates user-facing inconsistency.
- However, the source model does not enforce that the stored total/severity/item-9 flag match the responses.

Impact:
- Inconsistent seed data can silently accumulate.
- Other future code may read the stored `case.phq9` fields directly and bypass recomputation.

Recommendation:
- Add a model validator that checks the derived PHQ-9 fields against `responses`, or remove the redundant stored fields from the seed schema.

### 6. Low: Crisis copy in the service layer does not yet include the full escalation language required by the v2 plan

Files:
- `backend/app/services/crisis.py:8-18`
- `docs/implementation-plan-v2.md:239-243`
- `docs/disclaimers.md:25`

Why this matters:
- The plan says crisis guidance should include immediate safety assessment, same-day psychiatric/emergency escalation, and use of `988` or emergency services if acute self-harm concern is present.
- The current `clinician_actions` mention urgent review and same-day escalation, but not `988` or emergency services.

Impact:
- If the frontend reuses API-provided crisis copy, the required escalation guidance is incomplete.

Recommendation:
- Expand the crisis action copy to match the approved crisis wording in the docs, or make the frontend consume a fixed reviewed crisis-copy source.

## Component Assessment

| Component | Result | Notes |
|---|---|---|
| `backend/app/main.py` | Pass with concerns | Clean scaffold and health endpoint, but `/health` depends on data loading and has no failure handling. |
| `backend/app/api/cases.py` | Fail | Main safety issue: crisis-case detail still exposes routine genomics/history content; also lacks defensive error handling. |
| `backend/app/services/phq9.py` | Pass | Scoring bands are correct and item 9 positivity logic is correct. |
| `backend/app/services/crisis.py` | Pass with concerns | Core trigger logic is correct (`item_9_score > 0`), but crisis copy is not yet fully aligned with required escalation wording. |
| `backend/app/services/discussion.py` | Pass with concerns | Correctly avoids treatment/dosing/risk outputs, but its crisis-safe behavior is undermined by the API still returning routine fields. |
| `backend/app/models/case.py` | Pass with concerns | Good use of `extra=\"forbid\"` and constrained literals, but PHQ-9 source-field consistency is not enforced. |
| `backend/app/core/config.py` | Pass with concerns | Minimal and clear, but hard-coded pathing and lack of environment/config validation reduce robustness. |
| `backend/tests/test_phq9.py` | Fail | Logic assertions are good, but the test module is not runnable from repo root without `PYTHONPATH=backend`; edge coverage is still narrow. |
| `backend/tests/test_crisis.py` | Fail | Basic trigger coverage is correct, but the same import-path issue exists and there is no API/integration coverage. |
| `backend/requirements.txt` | Pass with concerns | Appropriate top-level dependencies for Week 2, but the repo lacks an accompanying reproducible install/test setup. |

## Safety Review

### Safety criteria check

| Criterion | Result | Notes |
|---|---|---|
| No treatment/dosing outputs | Pass | I found no treatment, dose, titration, or risk-score outputs in the reviewed backend files or returned case content. |
| PHQ-9 crisis properly handled | Fail | Core trigger logic is correct, but the API contract still exposes routine crisis-prohibited content. |
| Crisis trigger correct (`item 9 > 0`) | Pass | Implemented correctly in `detect_crisis()` and reflected in `score_phq9()`. |
| Clinician-facing only | Pass with concerns | Copy is clinician-facing, but nothing in the API contract itself prevents a future patient-facing consumer. |
| Discussion prompts, not treatment | Pass | Discussion output stays in prompt/discussion framing and avoids treatment instructions. |
| No PHI / synthetic only | Pass | Reviewed code handles static synthetic JSON only; no uploads, auth, or patient data intake paths were introduced. |

## Correctness Review

### Verified correct
- PHQ-9 total scoring logic is correct.
- Severity-band thresholds are correct: `0-4`, `5-9`, `10-14`, `15-19`, `20-27`.
- Crisis trigger logic is correct: any item 9 score greater than `0` triggers urgent review.
- 404 handling for missing case IDs is implemented correctly in the route handler.
- The returned PHQ-9 result is recomputed from item responses rather than trusting stored JSON metadata.

### Limitations / gaps
- Integer range validation exists, but tests do not cover non-integer values or malformed list contents.
- Endpoint behavior is not covered by automated tests.
- Data loading failure paths are not covered by automated tests.

## Security and Input Validation Review

### Strengths
- Pydantic models use `extra="forbid"` throughout, which is the right default for this prototype.
- The backend accepts no real-patient input, uploads, or free-text generation inputs.
- The static JSON data uses synthetic-only content and does not contain names, DOBs, contact data, or other PHI.

### Residual risks
- The backend is safe mostly because it serves static curated data; there is not yet a stronger configuration or runtime guardrail layer.
- The API still returns more content than should be available in a crisis path.

## Testing Review

Current status:
- Unit logic for PHQ-9 and crisis detection is covered at a basic level.
- I verified those tests pass with `PYTHONPATH=backend python3 -m pytest backend/tests/test_phq9.py backend/tests/test_crisis.py`.

Observed failures:
- Standard repo-root test execution fails because imports are not configured for the current package layout.
- I could not perform a true FastAPI endpoint smoke test in this environment because `fastapi` is not installed locally here, although it is declared in `backend/requirements.txt`.

Missing coverage:
- Endpoint tests
- Case-loader error tests
- Crisis-case response-shape tests
- PHQ-9 boundary tests for all score cutoffs
- Non-integer / malformed response validation tests

## Recommendations

Required before Week 3:
1. Fix the crisis-case API contract so routine genomics and other non-urgent content are not exposed during urgent safety review.
2. Fix test import/setup so backend tests run from the repository root without manual `PYTHONPATH` manipulation.
3. Add API-level tests for `/cases`, `/cases/{case_id}`, `/health`, 404 behavior, and crisis-case response restrictions.

Recommended soon after:
1. Add controlled error handling around synthetic case loading and validation.
2. Enforce PHQ-9 source-data consistency in the seed model.
3. Align backend crisis copy with the approved escalation wording, including `988` / emergency-services guidance where appropriate.

## Week 3 Readiness

Conclusion: **Not ready for Week 3 yet.**

Rationale:
- The core PHQ-9 scoring and crisis trigger are implemented correctly.
- The overall architecture is appropriately narrow for a clinician-facing, synthetic-only prototype.
- However, the highest-risk workflow is not safely enforced at the API contract level, and the test/setup quality is not strong enough for frontend integration work to proceed confidently.

Required fixes before proceeding:
1. Enforce crisis-state suppression/locking of routine content in the case-detail API response.
2. Make the backend test suite runnable in a standard project-root workflow.
3. Add API/integration coverage for the Week 2 endpoints and crisis path.
