# PHQ-9 Item 9 Crisis Escalation Copy

## Trigger

Show this workflow whenever **PHQ-9 item 9 is greater than 0**.

## Primary Banner

**Urgent safety review required**

This synthetic case includes a positive response to PHQ-9 item 9. Immediately shift the interface into crisis review mode and keep that state active for the entire case review. PHQ-9 is a screening tool only; a positive item 9 response requires direct clinician assessment now.

## Required Actions

1. Assess immediate safety and current self-harm risk now.
2. Determine whether the situation requires same-day psychiatric evaluation, emergency referral, or emergency services activation.
3. Use 988 or local emergency services if there is acute concern for imminent self-harm.
4. Do not defer this review to a routine follow-up workflow.
5. Keep routine education, genomics content, and routine summary prompts unavailable for the rest of the case review, even after acknowledgement.

## Secondary Support Text

- Replace standard discussion prompts with safety-focused prompts for the full duration of the case review.
- Keep the escalation state visible across every crisis-state screen and subview.
- Require explicit acknowledgement before allowing access to the locked crisis-review workspace.
- Do not restore routine education, genomics, or routine summary sections after acknowledgement; acknowledgement only confirms the clinician saw the warning.

## Suggested UI Labels

### Banner heading

`Urgent safety review required`

### Banner body

`Positive PHQ-9 item 9 response. Pause routine review and assess immediate safety now. Crisis review mode remains active for the full case review. Consider same-day psychiatric evaluation, emergency referral, 988, or emergency services as clinically appropriate.`

### Acknowledgement checkbox

`I understand that this screening result requires immediate clinician safety assessment and that routine workflow remains locked for the rest of this case review.`

### Locked-state helper text

`Routine educational content, genomics content, and routine summary prompts remain hidden for the entire crisis case review.`

## Safety-Focused Prompt Set

- `Assess whether there is current suicidal ideation, intent, plan, or recent self-harm behavior.`
- `Clarify whether the synthetic case suggests imminent risk requiring emergency intervention.`
- `Review whether same-day mental health evaluation is needed before any routine menopause discussion.`
- `Document that PHQ-9 item 9 is a screening flag and not a diagnosis by itself.`
- `Continue using crisis-only prompts for the remainder of the case review; do not return to routine educational prompts in this session.`

## Footer Disclaimer

`This prototype demonstrates crisis-escalation workflow using synthetic cases only. It does not replace clinician judgment, emergency protocols, or local policy.`
