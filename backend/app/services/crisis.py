from app.models.case import CrisisState


def detect_crisis(item_9_score: int) -> CrisisState:
    if item_9_score < 0 or item_9_score > 3:
        raise ValueError("PHQ-9 item 9 score must be between 0 and 3.")

    if item_9_score > 0:
        return CrisisState(
            crisis_triggered=True,
            workflow_status="urgent_safety_review",
            reason=(
                "Urgent clinician safety review required. Positive PHQ-9 item 9 response. Pause routine review and assess immediate safety now. "
                "Crisis review mode remains active for the full case review."
            ),
            clinician_actions=[
                "Pause routine menopause discussion until safety review is completed.",
                "Assess immediate safety and current self-harm concern now using local emergency workflow.",
                "Determine whether same-day psychiatric evaluation, emergency referral, or emergency services activation is required.",
                "Use 988 or local emergency services if there is acute concern for imminent self-harm.",
                "Do not restore routine education, genomics content, or routine discussion prompts during this crisis case review.",
            ],
        )

    return CrisisState(
        crisis_triggered=False,
        workflow_status="routine_review",
        reason="PHQ-9 item 9 is not positive. Routine clinician review may continue.",
        clinician_actions=[
            "Continue clinician-facing review of symptoms and history.",
            "Use discussion prompts for structured follow-up questions.",
        ],
    )
