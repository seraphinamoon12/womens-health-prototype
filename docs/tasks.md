# Tasks & Implementation Roadmap

## Week 1: Safety, Scope, and Demo Data
*Target: March 13-19, 2026*

### Safety and Scope Documentation
- [x] Finalize intended use and non-goals documentation
- [x] Draft educational content boundaries
- [x] Draft required disclaimers
- [x] Draft PHQ-9 item 9 crisis escalation copy

### Synthetic Data
- [x] Define synthetic data schema for 6-8 curated cases
- [x] Create initial synthetic case library
- [ ] Validate synthetic cases against prohibited fields list

### Wireframes
- [x] Create clinician-facing workflow wireframes
- [x] Create clinician/clerk workflow description
- [ ] Review wireframes for crisis-state prominence

### Repository Cleanup
- [x] Remove patient-facing requirements from active project docs
- [x] Remove treatment-recommendation requirements from active project docs
- [x] Remove patient portal requirements from active project docs
- [x] Remove consumer DNA upload requirements from active project docs
- [ ] Sweep future changes for prohibited terms and fields

## Week 2 Preview

- [ ] Implement static clinician case review shell
- [ ] Render synthetic case summaries
- [ ] Implement PHQ-9 scoring logic
- [ ] Implement crisis escalation state
- [ ] Add educational content sections with fixed disclaimers
- [ ] Add exploratory genomics display without downstream decision logic

## Prohibited Build Items

Do not implement:
- patient login
- patient portal
- raw data upload
- genomics parser
- treatment recommendation engine
- dosing calculator
- risk score generator for VTE, cardiovascular disease, cancer, or medication response
- report generation for patient handoff

**Last Updated:** 2026-03-13
