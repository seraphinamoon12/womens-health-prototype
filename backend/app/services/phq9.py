from app.models.case import PHQ9ScoreResult, Phq9SeverityBand


def get_severity_band(total_score: int) -> Phq9SeverityBand:
    if total_score <= 4:
        return "minimal"
    if total_score <= 9:
        return "mild"
    if total_score <= 14:
        return "moderate"
    if total_score <= 19:
        return "moderately severe"
    return "severe"


def score_phq9(responses: list[int]) -> PHQ9ScoreResult:
    if len(responses) != 9:
        raise ValueError("PHQ-9 requires exactly 9 item responses.")

    if any(response < 0 or response > 3 for response in responses):
        raise ValueError("Each PHQ-9 response must be an integer between 0 and 3.")

    total_score = sum(responses)
    item_9_score = responses[8]

    return PHQ9ScoreResult(
        total_score=total_score,
        severity_band=get_severity_band(total_score),
        item_9_score=item_9_score,
        item_9_positive=item_9_score > 0,
    )
