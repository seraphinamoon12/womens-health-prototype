# Women's Health Prototype — Implementation Plan v2

**Project:** Women's Health Prototype  
**Version:** v2  
**Date:** March 13, 2026  
**Purpose:** Safe 6-week demo for clinician education and workflow discussion  
**Positioning:** Non-clinical prototype using synthetic data only

---

## 1. Executive Summary

This revised plan replaces the original patient-facing genomics treatment concept with a **clinician-facing discussion tool** that is safer, narrower, and achievable in 6 weeks.

The prototype will:
- Use **synthetic patient profiles only**
- Present **discussion prompts**, not individualized care recommendations
- Include **PHQ-9 screening with crisis escalation workflow**
- Provide **educational menopause content**
- Show a **mock genomics panel** labeled **"exploratory / not for medical decision-making"**

The prototype will **not**:
- accept real patient data or uploads
- process PHI
- generate care-selection protocols
- select hormone formulation, route, or medication amount
- estimate VTE or cardiovascular risk
- use ML or AI risk prediction
- rely on consumer DNA files from 23andMe or Ancestry

This keeps the demo in a defensible lane: a workflow and education prototype for clinician review, not a medical device or production clinical system.

---

## 2. Safety and Regulatory Guardrails

### 2.1 Intended Use

The prototype is a **clinician-facing educational and workflow demonstration**. It helps a clinician review a synthetic case, see structured screening results, and explore conversation prompts for menopause-related care.

It does not diagnose, treat, or recommend a specific intervention.

### 2.2 Explicit Non-Goals

The prototype will not:
- provide patient-specific care advice
- rank therapies
- output a preferred protocol
- suggest medication amounts or titration
- infer contraindications
- convert genomic markers into care-selection rules
- claim genomic prediction of depression, menopause timing, or HRT response

### 2.3 Regulatory-Safe Positioning

To reduce FDA SaMD risk, every workflow and screen should reinforce that the product:
- is for **demo and educational use**
- uses **synthetic profiles only**
- supports **clinician discussion**, not automation of care
- requires independent clinician judgment for any real-world decision

Required UI labels:
- `Synthetic demonstration case`
- `For education and workflow testing only`
- `Exploratory genomics display only`
- `Not for medical decision-making`

---

## 3. Demo Scope

### 3.1 In Scope

- Synthetic patient case library
- Clinician-facing case review dashboard
- PHQ-9 questionnaire display and scoring
- Crisis escalation workflow for positive suicide-risk screening
- Menopause symptom summary
- Educational content on menopause care options
- Mock genomics panel with disclaimers
- Discussion summary for clinician review

### 3.2 Out of Scope

- Real user accounts for patients
- Patient portal
- Real lab integrations
- Consumer DNA upload or parsing
- EHR integration
- Report generation for patient handoff
- Longitudinal treatment monitoring
- Medication recommendation engine
- ML models
- Production compliance program

---

## 4. Safety-First Architecture

### 4.1 Core Principle

The architecture should make unsafe use difficult by design. The easiest path through the system must be the safe path.

### 4.2 System Design

**Frontend**
- React application
- Clinician-facing demo interface only
- No patient login or patient workflow

**Backend**
- FastAPI service
- Serves synthetic case data, questionnaire scoring, educational content, and discussion prompts
- No inference engine for treatment selection

**Data Store**
- Static JSON or lightweight database containing only synthetic cases
- No names, dates of birth, addresses, uploaded files, or free-text notes from real people

**Deployment**
- Demo deployment is acceptable only because the app contains synthetic data only
- No HIPAA claims in architecture or documentation
- No Lightsail discussion is needed because the prototype will not handle PHI

### 4.3 Safety Boundaries in Code

Implement hard constraints:
- no file-upload endpoint
- no genomics parser
- no individualized care-selection module
- no medication-amount fields in schema
- no VTE/CV risk label generation
- no free-text prompt path that could generate medical advice

If a future team wants clinical functionality, it must be a separate roadmap with separate regulatory, clinical, and privacy review.

---

## 5. Synthetic Data Strategy

### 5.1 Data Policy

The prototype will use **synthetic data only**. No real PHI, no de-identified patient exports, and no consumer raw DNA files.

### 5.2 Synthetic Case Design

Create 6 to 8 curated synthetic profiles covering realistic presentation patterns:
- perimenopause with moderate depressive symptoms
- vasomotor symptoms with sleep disruption
- prior depression history with current low PHQ-9 score
- severe PHQ-9 with item 9 positive
- hormone-avoidant patient preference scenario
- uncertain symptom attribution scenario

Each synthetic case should include:
- case ID
- age range
- menopause stage descriptor
- symptom summary
- PHQ-9 responses
- relevant history fields for discussion
- a mock genomics panel for display only

### 5.3 Mock Genomics Panel Rules

The genomics section is a visual demo element only.

Allowed content:
- marker names
- genotype display
- plain-language note that evidence is emerging
- statement that the information is exploratory and not used for care decisions

Disallowed content:
- care-selection implications
- medication-amount implications
- metabolism labels implying a more rapid or slower processing state
- depression prediction
- HRT response prediction
- cancer/VTE/CV risk prediction

Example genomics disclaimer:

`This panel is a mock exploratory display for demo purposes only. These markers are not used to generate real-world care directives or personalized scoring in this prototype.`

---

## 6. Clinician Workflow

### 6.1 Workflow Goal

The workflow should help a clinician review a synthetic case consistently and identify topics for follow-up conversation.

### 6.2 Proposed Demo Flow

1. Clinician opens a synthetic case.
2. System displays menopause symptom summary and structured history fields.
3. Clinician reviews PHQ-9 results.
4. If PHQ-9 item 9 is positive, the interface switches to crisis escalation guidance.
5. Clinician reviews educational menopause options content.
6. Clinician reviews exploratory genomics panel with disclaimer.
7. System generates a **discussion summary**, not a care plan.

### 6.3 Discussion Summary Output

The summary should include prompts such as:
- `Clarify symptom priorities: mood, sleep, vasomotor symptoms, or cycle changes`
- `Review psychiatric history and current mental health supports`
- `Discuss whether symptoms warrant urgent behavioral health evaluation`
- `Review general menopause treatment categories and shared decision-making considerations`
- `Explain that the displayed genomics panel is exploratory and should not drive care decisions`

The summary should not include:
- `Start transdermal estradiol`
- `Use amount X`
- `Avoid oral therapy`
- `Low VTE risk`
- `Low cardiovascular risk`
- `Non-hormonal therapy recommended`

---

## 7. PHQ-9 Crisis Escalation Workflow

### 7.1 Safety Principle

PHQ-9 is a screening instrument, not a diagnosis or autonomous treatment trigger. Item 9 requires immediate escalation logic in the interface.

### 7.2 Required Logic

If PHQ-9 item 9 is greater than 0:
- immediately show a high-visibility crisis banner
- stop any normal summary flow
- replace routine discussion prompts with urgent safety actions
- require clinician acknowledgement before proceeding

### 7.3 Crisis Banner Content

The banner should instruct the clinician to:
- assess immediate safety now
- determine whether same-day psychiatric evaluation or emergency referral is needed
- use emergency services or 988 if there is acute self-harm concern
- avoid deferring follow-up to a routine future check-in

### 7.4 Demo Constraints

Because the demo is synthetic-only:
- the workflow is instructional, not operational
- no real paging, texting, or emergency dispatch is required
- the UI should still simulate a realistic escalation path

### 7.5 Non-Crisis PHQ-9 Handling

For cases without item 9 positivity:
- display total score
- categorize symptom severity for clinician review
- provide discussion prompts only
- avoid individualized care suggestions tied to score

---

## 8. Clinical Content Boundaries

### 8.1 Menopause Education Content

Educational content may cover:
- menopause stages and symptom patterns
- broad categories of treatment options
- hormone vs non-hormone approaches at a high level
- the importance of individualized risk assessment by a clinician
- when mental health symptoms warrant prompt evaluation

### 8.2 Required Cautions

Content must avoid false reassurance. Specifically:
- do not label VTE risk as low based on genetics
- do not label cardiovascular risk as low based on incomplete data
- do not imply contraindication screening is complete
- do not present fezolinetant or antidepressants as recommended depression interventions in this tool

Recommended caution text:

`Menopause care selection depends on full clinical history, comorbidities, patient preferences, and clinician judgment. This prototype does not assess cardiovascular risk, thromboembolic risk, or treatment contraindications.`

---

## 9. Technical Implementation

### 9.1 Minimal Stack

| Layer | Choice |
|-------|--------|
| Frontend | React |
| Backend | FastAPI |
| Data | Static JSON or PostgreSQL with synthetic records only |
| Styling | Existing project choice |
| Hosting | Any standard demo host suitable for synthetic-only data |

### 9.2 Key Modules

- `case-library`: serves curated synthetic profiles
- `phq9-service`: scores PHQ-9 and triggers crisis state
- `discussion-summary`: builds clinician prompts from structured case data
- `education-content`: serves menopause education copy
- `genomics-display`: renders exploratory mock panel with disclaimer

### 9.3 Modules Removed From v2

- genomics parser
- SNP interpretation engine
- ML risk model
- care-protocol generator
- medication-amount calculator
- patient report PDF
- consumer DNA import pipeline

---

## 10. Deliverables

By the end of 6 weeks, the prototype should provide:
- a working clinician-facing demo app
- 6 to 8 synthetic patient cases
- PHQ-9 scoring with crisis escalation state
- educational menopause content pages
- exploratory genomics panel with fixed disclaimer
- discussion summary output for clinician review
- concise safety and positioning language in the UI and docs

---

## 11. Realistic 6-Week Timeline

### Week 1: Safety, Scope, and Content Design

- Finalize intended use and non-goals
- Remove patient-facing and individualized-care-selection requirements
- Define synthetic data schema
- Write crisis escalation workflow copy
- Draft educational content boundaries and disclaimers
- Create wireframes for clinician workflow

### Week 2: Backend and Synthetic Case Library

- Scaffold FastAPI app
- Build synthetic case library endpoints
- Implement PHQ-9 scoring logic
- Add crisis state rules for item 9
- Add structured discussion-summary generator

### Week 3: Frontend Case Review Experience

- Build clinician dashboard
- Build case selector and case detail views
- Display symptom summary and PHQ-9 results
- Implement high-visibility crisis escalation UI

### Week 4: Education and Exploratory Genomics Display

- Add menopause education pages/cards
- Add mock genomics panel component
- Add disclaimers and safety labels across all screens
- Validate that genomics display has no downstream decision logic

### Week 5: Integration, QA, and Content Review

- Integrate frontend and backend
- Test all synthetic cases
- Verify crisis path behavior
- Review all copy for regulatory-safe wording
- Remove any residual dosing, protocol, or risk-language leakage

### Week 6: Demo Hardening and Documentation

- Polish UX for demo flow
- Add seed/reset utilities for synthetic data
- Prepare demo script and screenshots
- Finalize implementation notes and known limitations
- Confirm documentation states `synthetic only` and `not for medical decision-making`

---

## 12. Acceptance Criteria

The plan is successful only if all of the following are true:
- no real patient data is accepted anywhere in the system
- no consumer DNA upload is available
- no treatment or dosing recommendation appears in UI, API, or content
- PHQ-9 item 9 triggers a crisis escalation state
- no VTE or cardiovascular false reassurance is shown
- genomics is clearly labeled exploratory and non-decisional
- the interface is clinician-facing, not patient-facing
- the build is demo-ready within 6 weeks

---

## 13. Risks and Mitigations

### Risk: Scope creep back into treatment advice

Mitigation:
- treat treatment-output fields as prohibited schema
- review copy and API payloads before demo

### Risk: Genomics language becomes clinically suggestive

Mitigation:
- use fixed disclaimer text
- prohibit genotype-to-action mappings in code and content

### Risk: PHQ-9 crisis workflow is visually easy to miss

Mitigation:
- require blocking banner, high-contrast styling, and acknowledgement state

### Risk: Team informally treats synthetic architecture as production-ready

Mitigation:
- document that v2 is not a HIPAA architecture, not a regulated product strategy, and not suitable for real clinical deployment

---

## 14. Future Roadmap After Demo

Anything beyond this demo requires a separate evaluation before implementation:
- regulatory assessment for FDA device implications
- clinical governance model
- real-data privacy and security architecture
- HIPAA and vendor/BAA review
- clinical evidence review for any genomics claim
- legal review of intended use and marketing language

These items are intentionally outside the 6-week plan.

---

## 15. Final Positioning Statement

This v2 prototype is a **synthetic-data, clinician-facing discussion tool** for demonstrating workflow concepts in menopause-related screening and education. It does **not** provide medical recommendations, does **not** rely on consumer genomics, and does **not** support real-world treatment decisions.
