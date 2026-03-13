from app.services.phq9 import get_severity_band, score_phq9


def test_score_phq9_returns_expected_total_and_item_9_status() -> None:
    result = score_phq9([1, 2, 1, 1, 1, 1, 2, 0, 0])

    assert result.total_score == 9
    assert result.severity_band == "mild"
    assert result.item_9_score == 0
    assert result.item_9_positive is False


def test_score_phq9_marks_item_9_positive_when_nonzero() -> None:
    result = score_phq9([3, 3, 2, 3, 2, 2, 3, 2, 1])

    assert result.total_score == 21
    assert result.severity_band == "severe"
    assert result.item_9_score == 1
    assert result.item_9_positive is True


def test_get_severity_band_covers_all_ranges() -> None:
    assert get_severity_band(0) == "minimal"
    assert get_severity_band(5) == "mild"
    assert get_severity_band(10) == "moderate"
    assert get_severity_band(15) == "moderately severe"
    assert get_severity_band(20) == "severe"


def test_score_phq9_rejects_invalid_response_lengths() -> None:
    try:
        score_phq9([0] * 8)
    except ValueError as exc:
        assert str(exc) == "PHQ-9 requires exactly 9 item responses."
    else:
        raise AssertionError("Expected ValueError for invalid PHQ-9 response count.")


def test_score_phq9_rejects_out_of_range_item_scores() -> None:
    try:
        score_phq9([0, 0, 0, 0, 0, 0, 0, 0, 4])
    except ValueError as exc:
        assert str(exc) == "Each PHQ-9 response must be an integer between 0 and 3."
    else:
        raise AssertionError("Expected ValueError for out-of-range PHQ-9 response.")
