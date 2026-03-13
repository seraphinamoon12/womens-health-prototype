from app.models.case import CrisisState, DiscussionSummary, SyntheticCase


def generate_discussion_summary(case: SyntheticCase, crisis_state: CrisisState) -> DiscussionSummary:
    priority_topics = [
        f"Clarify symptom priorities across mood, sleep, vasomotor symptoms, and cycle changes for {case.case_id}.",
        "Review current supports, preferences, and what the clinician needs to clarify outside this prototype.",
    ]

    history_review_topics = [
        *case.history_for_discussion.psychiatric_history,
        *case.history_for_discussion.menstrual_or_menopause_history,
        *case.history_for_discussion.current_supports,
        *case.history_for_discussion.patient_preferences,
    ]

    if crisis_state.crisis_triggered:
        return DiscussionSummary(
            safety_focus="Urgent safety review required before routine educational discussion.",
            priority_topics=[
                "Address immediate safety concerns before any routine menopause workflow steps.",
                "Limit the interface discussion to clinician escalation prompts and relevant safety context.",
            ],
            history_review_topics=history_review_topics,
            clinician_prompts=[
                "Assess immediate safety concerns and determine whether same-day escalation is required.",
                "Review available supports and the safest next conversation step under local emergency workflow.",
                "Defer routine education, exploratory genomics review, and non-urgent discussion until safety review is complete.",
            ],
            genomics_note="Exploratory genomics content should remain deprioritized during crisis workflow and must not drive real-world care decisions.",
        )

    return DiscussionSummary(
        safety_focus="No crisis trigger from PHQ-9 item 9; continue clinician-facing discussion workflow.",
        priority_topics=priority_topics,
        history_review_topics=history_review_topics,
        clinician_prompts=case.discussion_prompts,
        genomics_note="Exploratory genomics display is for education only and is not used to generate real-world care directives or personalized scoring.",
    )
