from app.services.crisis import detect_crisis


def test_detect_crisis_triggers_urgent_state_for_positive_item_9() -> None:
    result = detect_crisis(1)

    assert result.crisis_triggered is True
    assert result.workflow_status == "urgent_safety_review"
    assert "Urgent clinician safety review" in result.reason


def test_detect_crisis_keeps_routine_state_for_zero_item_9() -> None:
    result = detect_crisis(0)

    assert result.crisis_triggered is False
    assert result.workflow_status == "routine_review"


def test_detect_crisis_rejects_invalid_scores() -> None:
    try:
        detect_crisis(4)
    except ValueError as exc:
        assert str(exc) == "PHQ-9 item 9 score must be between 0 and 3."
    else:
        raise AssertionError("Expected ValueError for invalid item 9 score.")
