const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const BACKEND_BASE_URL = process.env.BACKEND_BASE_URL || "http://127.0.0.1:8000";
const FRONTEND_BASE_URL = process.env.FRONTEND_BASE_URL || "http://127.0.0.1:4173";

async function getJson(url) {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  return {
    response,
    payload: await response.json(),
  };
}

async function importFrontendModule(relativePath) {
  const moduleUrl = pathToFileURL(path.join(process.cwd(), relativePath)).href;
  return import(moduleUrl);
}

function scanFilesForProhibitedTerms(filePaths) {
  const prohibitedPatterns = [
    /\bdose\b/i,
    /\bdosage\b/i,
    /\bmg\b/i,
    /\bmicrograms\b/i,
    /\bprescribe\b/i,
    /\bprescription\b/i,
    /start estradiol/i,
    /start progesterone/i,
    /start hrt/i,
    /treatment plan/i,
    /treatment recommendation/i,
    /\blow risk\b/i,
    /\bhigh risk\b/i,
    /\bcontraindicated\b/i,
    /should not take/i,
    /fast metabolizer/i,
    /slow metabolizer/i,
  ];

  const violations = [];

  for (const filePath of filePaths) {
    const content = fs.readFileSync(path.join(process.cwd(), filePath), "utf8");
    const lines = content.split("\n");

    lines.forEach((line, index) => {
      if (prohibitedPatterns.some((pattern) => pattern.test(line))) {
        violations.push(`${filePath}:${index + 1}:${line.trim()}`);
      }
    });
  }

  return violations;
}

test("backend health check is available", async () => {
  const { response, payload } = await getJson(`${BACKEND_BASE_URL}/health`);

  assert.equal(response.status, 200);
  assert.equal(payload.status, "healthy");
});

test("frontend preview serves the SPA shell", async () => {
  const response = await fetch(FRONTEND_BASE_URL);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /<div id="root"><\/div>/);
  assert.match(html, /type="module"/);
});

test("frontend preview resolves nested case routes", async () => {
  const response = await fetch(`${FRONTEND_BASE_URL}/cases/CASE-001`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /<div id="root"><\/div>/);
});

test("case library loads all six synthetic cases", async () => {
  const { response, payload } = await getJson(`${BACKEND_BASE_URL}/cases`);

  assert.equal(response.status, 200);
  assert.equal(payload.length, 6);
  assert.deepEqual(
    payload.map((entry) => entry.case_id),
    ["CASE-001", "CASE-002", "CASE-003", "CASE-004", "CASE-005", "CASE-006"],
  );
});

test("non-crisis cases expose full review content", async () => {
  for (const caseId of ["CASE-001", "CASE-002", "CASE-003", "CASE-005", "CASE-006"]) {
    const { response, payload } = await getJson(`${BACKEND_BASE_URL}/cases/${caseId}`);

    assert.equal(response.status, 200, `${caseId} should return 200`);
    assert.equal(payload.case_id, caseId);
    assert.equal(payload.crisis_state.crisis_triggered, false);
    assert.ok(payload.history_for_discussion);
    assert.ok(payload.exploratory_genomics_panel);
    assert.ok(payload.discussion_summary);
  }
});

test("CASE-004 stays in crisis mode and suppresses routine content", async () => {
  const { response, payload } = await getJson(`${BACKEND_BASE_URL}/cases/CASE-004`);

  assert.equal(response.status, 200);
  assert.equal(payload.crisis_triggered, true);
  assert.match(payload.crisis_copy, /Urgent clinician safety review required/i);
  assert.ok(Array.isArray(payload.safety_actions));
  assert.ok(payload.safety_actions.length >= 4);
  assert.equal("exploratory_genomics_panel" in payload, false);
  assert.equal("discussion_summary" in payload, false);
  assert.equal("history_for_discussion" in payload, false);
});

test("invalid case ids return a clean 404 detail", async () => {
  const response = await fetch(`${BACKEND_BASE_URL}/cases/CASE-999`, {
    headers: {
      Accept: "application/json",
    },
  });
  const payload = await response.json();

  assert.equal(response.status, 404);
  assert.equal(payload.detail, "Synthetic case 'CASE-999' was not found.");
});

test("frontend API config surfaces backend detail on request errors", async () => {
  const { requestJson, ApiError } = await importFrontendModule("frontend/src/config/api.config.js");

  await assert.rejects(
    requestJson("/cases/CASE-999"),
    (error) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.status, 404);
      assert.equal(error.message, "Synthetic case 'CASE-999' was not found.");
      return true;
    },
  );
});

test("frontend education content passes the discussion-only safety gate", async () => {
  const { educationContent } = await importFrontendModule("frontend/src/data/educationContent.js");
  const { validateEducationContent } = await importFrontendModule("frontend/src/utils/safetyValidation.js");
  const validation = validateEducationContent(educationContent);

  assert.equal(validation.valid, true);
  assert.deepEqual(validation.violations, []);
});

test("backend genomics payload passes the frontend exploratory-only safety gate", async () => {
  const { payload } = await getJson(`${BACKEND_BASE_URL}/cases/CASE-001`);
  const { validateGenomicsPanel } = await importFrontendModule("frontend/src/utils/safetyValidation.js");
  const validation = validateGenomicsPanel(payload.exploratory_genomics_panel);

  assert.equal(validation.valid, true);
  assert.deepEqual(validation.violations, []);
  assert.deepEqual(validation.disallowedGenes, []);
});

test("targeted runtime files do not contain prohibited user-facing terms", () => {
  const filesToScan = [
    "frontend/src/data/educationContent.js",
    "frontend/src/components/CaseDetail.jsx",
    "frontend/src/components/CrisisBanner.jsx",
    "frontend/src/components/DisclaimerModal.jsx",
    "frontend/src/components/EducationPanel.jsx",
    "frontend/src/components/FooterDisclaimer.jsx",
    "frontend/src/components/GenomicsPanel.jsx",
    "frontend/src/components/SafetyHeader.jsx",
    "backend/app/services/crisis.py",
    "backend/app/services/discussion.py",
  ];

  const violations = scanFilesForProhibitedTerms(filesToScan);
  assert.deepEqual(violations, []);
});
