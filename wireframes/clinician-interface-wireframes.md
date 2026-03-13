# Clinician Interface Wireframes

## Screen 1: Case Library

Purpose: let a clinician reviewer open one curated synthetic case.

```text
+----------------------------------------------------------------------------------+
| Women's Health Prototype                                                        |
| Persistent Safety Header: Synthetic cases only | Clinician-facing only |        |
| Education-only prototype | Not for medical decisions | No treatment/dosing/risk |
+----------------------------------------------------------------------------------+
| Case Library                                                                     |
| [CASE-001] Early perimenopause, moderate mood symptoms                           |
| [CASE-002] Vasomotor symptoms with severe sleep disruption                       |
| [CASE-003] Prior depression history, current mild symptoms                       |
| [CASE-004] Severe PHQ-9 with item 9 positive                                     |
| [CASE-005] Hormone-avoidant preference scenario                                  |
| [CASE-006] Uncertain symptom attribution                                         |
+----------------------------------------------------------------------------------+
| Footer: Exploratory genomics only | No treatment or dosing outputs               |
+----------------------------------------------------------------------------------+
```

## Screen 2: Case Review Default State

Purpose: review structured synthetic data without any treatment output.

```text
+----------------------------------------------------------------------------------+
| Women's Health Prototype                                                        |
| Persistent Safety Header: Synthetic cases only | Clinician-facing only |        |
| Education-only prototype | Not for medical decisions | No treatment/dosing/risk |
+------------------------------+------------------------+--------------------------+
| Left column                  | Center column          | Right column             |
| Demographics                 | PHQ-9                  | Discussion prompts       |
| - age range                  | - total score          | - symptom priorities     |
| - life stage                 | - severity band        | - history to clarify     |
|                              | - item 9 status        | - supports to review     |
| Symptom summary              |                        |                          |
| - vasomotor                  | Menopause education    | Exploratory genomics     |
| - sleep                      | - general categories   | - marker cards           |
| - mood                       | - shared decision note | - fixed disclaimer       |
| - cycle changes              |                        |                          |
+----------------------------------------------------------------------------------+
| Footer: Generated summaries are discussion prompts only                          |
+----------------------------------------------------------------------------------+
```

## Screen 3: Crisis Escalation State

Purpose: interrupt the normal workflow when PHQ-9 item 9 is positive.

```text
+==================================================================================+
| Women's Health Prototype                                                        |
| Persistent Safety Header: Synthetic cases only | Clinician-facing only |        |
| Education-only prototype | Not for medical decisions | No treatment/dosing/risk |
+==================================================================================+
| URGENT SAFETY REVIEW REQUIRED                                                    |
| Positive PHQ-9 item 9 response. Pause routine review and assess immediate safety |
| now. Crisis review mode remains active for the full case review. Consider same- |
| day psychiatric evaluation, 988, or emergency services.                         |
| [ ] I understand immediate clinician safety assessment is required and routine   |
|     review stays locked for the remainder of this case.                          |
+==================================================================================+
| Left column                  | Center column          | Right column             |
| PHQ-9 responses              | Safety actions         | Routine sections locked  |
| - total score                | 1. Assess immediate    | - discussion prompts     |
| - item 9 highlighted            safety now            | - routine education      |
|                              | 2. Decide on same-day  | - summary screen         |
|                              |    escalation          |                          |
|                              | 3. Keep crisis-only    | Crisis-only prompts      |
|                              |    review active       | - assess ideation/intent |
|                              | 4. Do not defer        | - review same-day needs  |
+----------------------------------------------------------------------------------+
| Footer: Synthetic workflow demonstration only | Crisis content is non-dismissible |
+----------------------------------------------------------------------------------+
```

## Screen 4: Discussion Summary

Purpose: provide a clinician-oriented prompt list after routine review.

```text
+----------------------------------------------------------------------------------+
| Women's Health Prototype                                                        |
| Persistent Safety Header: Synthetic cases only | Clinician-facing only |        |
| Education-only prototype | Not for medical decisions | No treatment/dosing/risk |
+----------------------------------------------------------------------------------+
| Discussion Summary                                                               |
| Persistent summary banner: Synthetic-only | Clinician-only | Education-only |    |
| Not for medical decisions | Discussion prompts only, not a treatment plan       |
+----------------------------------------------------------------------------------+
| - Clarify which symptoms are most disruptive                                     |
| - Review prior psychiatric history and current supports                          |
| - Discuss whether menopause-related symptom categories should be reviewed        |
| - Explain that genomics content is exploratory only                              |
| - Identify questions requiring independent clinical assessment                   |
+----------------------------------------------------------------------------------+
```
