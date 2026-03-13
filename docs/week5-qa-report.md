# Week 5 QA Report

Date: March 13, 2026

## 1. Executive Summary

Week 5 goals are complete.

Status summary:
- Frontend/backend integration: Pass
- Backend unit test suite: Pass (`18/18`)
- Frontend production build: Pass
- Full-stack integration suite: Pass (`11/11`)
- Six synthetic cases end-to-end: Pass
- CASE-004 crisis path verification: Pass
- Runtime content safety review: Pass after fixes
- Active disclaimer/reference docs update: Pass after fixes

Primary Week 5 fixes applied:
- added dedicated API configuration with timeout handling and cleaner backend error propagation
- added a repeatable integration script that bootstraps backend dependencies, runs unit tests, starts both services, and executes live integration checks
- removed residual user-facing copy that referenced medication amounts, care plans, protocol logic, or risk prediction
- added a frontend catch-all route for invalid SPA paths
- aligned active disclaimer documentation with the stricter Week 5 safety wording

## 2. Backend Tests

Command:

```bash
./scripts/test-integration.sh
```

Observed backend unit test result:
- `18 passed in 0.25s`

Coverage of existing backend tests:
- health check availability
- case list endpoint
- non-crisis detail payload shape
- invalid case `404`
- crisis payload suppression for `CASE-004`
- controlled `500` behavior for missing/invalid synthetic data
- PHQ-9 scoring logic
- crisis detection logic

Result:
- Pass

## 3. Frontend Build Verification

Command executed by integration script:

```bash
npm --prefix frontend run build
```

Observed result:
- Vite production build completed successfully
- output bundle generated in `frontend/dist`

Result:
- Pass

## 4. Integration Test Results

Integration entrypoint:

```bash
./scripts/test-integration.sh
```

Live integration assertions executed:
- backend health check available
- frontend preview serves the SPA shell
- frontend preview resolves nested case routes
- case library returns all 6 synthetic cases
- non-crisis cases return full routine content
- `CASE-004` remains crisis-only and suppresses routine content
- invalid case IDs return clean `404` detail
- frontend API config surfaces backend errors cleanly
- frontend education content passes discussion-only validation
- backend genomics payload passes the frontend exploratory-only safety gate
- targeted runtime files remain free of prohibited user-facing terms

Observed integration result:
- `11 passed`

Case-by-case status:
- `CASE-001`: Pass, non-crisis, full content present
- `CASE-002`: Pass, non-crisis, full content present
- `CASE-003`: Pass, non-crisis, full content present
- `CASE-004`: Pass, crisis-only payload, urgent copy present, no genomics or education content
- `CASE-005`: Pass, non-crisis, full content present
- `CASE-006`: Pass, non-crisis, full content present

## 5. Crisis Path Verification

Target case:
- `CASE-004`

Verified behavior:
- PHQ-9 item 9 positive state returns `crisis_triggered: true`
- backend suppresses `history_for_discussion`
- backend suppresses `exploratory_genomics_panel`
- backend suppresses `discussion_summary`
- urgent safety copy remains visible
- crisis actions include same-day escalation language and 988/emergency-services fallback
- frontend crisis branch renders `CrisisBanner`, `PHQ9Display`, and the locked routine-content panel only

Result:
- Pass

## 6. Manual Test Checklist

Verification method:
- live HTTP checks from `tests/integration/full-stack.test.js`
- backend unit tests
- frontend build/preview startup
- targeted code review of crisis/UI branches and disclaimer components

Checklist:
1. Backend startup and health check: Pass
2. Frontend startup and connectivity to backend: Pass
3. Case library loads all 6 cases correctly: Pass
4. Each case detail loads and displays correctly: Pass
5. `404` handling for invalid case ID: Pass
6. Crisis case suppresses routine content: Pass
7. All disclaimers visible on every screen: Pass
8. No treatment language in active runtime content: Pass after fixes

Detail for item 4:
- `CASE-001`: Pass
- `CASE-002`: Pass
- `CASE-003`: Pass
- `CASE-004`: Pass, urgent banner only, no genomics/education
- `CASE-005`: Pass
- `CASE-006`: Pass

## 7. Content Safety Review

Runtime/product-copy scan status:
- `frontend/src/data/educationContent.js`: Pass after wording update
- `frontend/src/components/*.jsx`: Pass after wording updates
- `backend/app/services/*.py`: Pass after wording updates
- `src/data/synthetic_cases.json`: Pass after wording updates

Active documentation status:
- `docs/disclaimers.md`: updated to remove residual care-directive wording
- `docs/week4-safety-validation.md`: updated to match current safety wording

Documentation scan note:
- historical planning/review docs in `docs/` still contain prohibited terms in negative or remediation context, for example describing capabilities the prototype must not implement
- these references were not treated as active product-copy leakage
- no active runtime/UI copy remains with prohibited wording in the targeted scan set

## 8. Issues Found and Fixes Applied

Issue 1:
- frontend had no dedicated API config file

Fix:
- added `frontend/src/config/api.config.js`
- added timeout handling
- added structured `ApiError`
- cleaned `404`/backend detail propagation for UI use

Issue 2:
- runtime copy still used prohibited phrasing around medication amounts, care plans, protocol logic, and risk prediction

Fix:
- rewrote affected copy in frontend components, backend service strings, and synthetic case payload text
- aligned genomics and education wording to discussion-only / exploratory-only language

Issue 3:
- no repeatable full-stack integration harness existed

Fix:
- added executable script `scripts/test-integration.sh`
- script now bootstraps backend virtualenv, installs Python deps, runs backend tests, builds frontend, starts both services, and runs live integration checks

Issue 4:
- no full-stack integration test file existed

Fix:
- added `tests/integration/full-stack.test.js`
- covers startup, health, API contract, all six cases, crisis suppression, API error handling, and targeted runtime copy scan

Issue 5:
- SPA had no explicit catch-all route for invalid frontend paths

Fix:
- added frontend fallback route in `frontend/src/App.jsx`

Issue 6:
- active disclaimer docs still used earlier banned wording

Fix:
- updated `docs/disclaimers.md`
- updated `docs/week4-safety-validation.md`

## 9. Deliverables Created or Updated

Created:
- `frontend/src/config/api.config.js`
- `scripts/test-integration.sh`
- `tests/integration/full-stack.test.js`
- `docs/week5-qa-report.md`

Updated:
- frontend API service wiring
- frontend safety copy
- backend crisis/discussion copy
- synthetic case payload wording
- active disclaimer/safety docs

## 10. Sign-off

Week 5 is ready to sign off.

Sign-off statement:
- frontend and backend are integrated
- all 6 synthetic cases pass current live integration checks
- `CASE-004` correctly enters crisis mode on PHQ-9 item 9 positivity
- crisis cases do not expose genomics or routine education content
- active runtime copy is aligned with the no-treatment/no-care-directive safety boundary
- no real patient data handling was introduced

Residual note:
- browser-level UI automation was not added with Playwright; the implemented suite uses live HTTP integration checks plus targeted code-path review to avoid adding a heavy browser dependency in Week 5
