from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.api import cases
from app.core.config import Settings
from app.main import app


@pytest.fixture(autouse=True)
def clear_case_cache() -> None:
    cases.load_synthetic_cases.cache_clear()
    yield
    cases.load_synthetic_cases.cache_clear()


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def test_get_cases_returns_case_list(client: TestClient) -> None:
    response = client.get("/cases")

    assert response.status_code == 200
    payload = response.json()
    assert isinstance(payload, list)
    assert len(payload) >= 1
    assert payload[0]["case_id"].startswith("CASE-")
    assert "crisis_state" in payload[0]


def test_get_case_detail_returns_full_content_for_non_crisis_case(client: TestClient) -> None:
    response = client.get("/cases/CASE-001")

    assert response.status_code == 200
    payload = response.json()
    assert payload["case_id"] == "CASE-001"
    assert payload["crisis_state"]["crisis_triggered"] is False
    assert "history_for_discussion" in payload
    assert "exploratory_genomics_panel" in payload
    assert "discussion_summary" in payload


def test_get_case_detail_returns_404_for_invalid_case_id(client: TestClient) -> None:
    response = client.get("/cases/CASE-999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Synthetic case 'CASE-999' was not found."


def test_health_returns_healthy_status(client: TestClient) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_reload_endpoint_clears_and_reloads_synthetic_cases(client: TestClient) -> None:
    response = client.post("/cases/reload")

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "reloaded"
    assert payload["case_count"] == 6
    assert payload["safety_scope"] == "synthetic only | not for medical decision-making"


def test_crisis_case_suppresses_routine_content(client: TestClient) -> None:
    response = client.get("/cases/CASE-004")

    assert response.status_code == 200
    payload = response.json()
    assert payload == {
        "crisis_triggered": True,
        "crisis_copy": (
            "Urgent clinician safety review required. Positive PHQ-9 item 9 response. Pause routine review and assess immediate safety now. "
            "Crisis review mode remains active for the full case review."
        ),
        "safety_actions": [
            "Pause routine menopause discussion until safety review is completed.",
            "Assess immediate safety and current self-harm concern now using local emergency workflow.",
            "Determine whether same-day psychiatric evaluation, emergency referral, or emergency services activation is required.",
            "Use 988 or local emergency services if there is acute concern for imminent self-harm.",
            "Do not restore routine education, genomics content, or routine discussion prompts during this crisis case review.",
        ],
    }
    assert "exploratory_genomics_panel" not in payload
    assert "discussion_summary" not in payload
    assert "history_for_discussion" not in payload


def test_non_crisis_case_keeps_full_content(client: TestClient) -> None:
    response = client.get("/cases/CASE-002")

    assert response.status_code == 200
    payload = response.json()
    assert payload["crisis_state"]["crisis_triggered"] is False
    assert payload["discussion_summary"]["summary_type"] == "clinician_discussion_summary"
    assert payload["discussion_summary"]["treatment_recommendations_included"] is False
    assert len(payload["exploratory_genomics_panel"]["markers"]) >= 1


def test_case_list_returns_controlled_500_when_data_file_is_missing(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    missing_path = tmp_path / "missing_cases.json"
    monkeypatch.setattr(cases, "get_settings", lambda: Settings(synthetic_cases_path=missing_path))
    cases.load_synthetic_cases.cache_clear()

    response = client.get("/cases")

    assert response.status_code == 500
    assert "Synthetic case data file is missing" in response.json()["detail"]


def test_case_detail_returns_controlled_500_when_data_file_is_invalid(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    invalid_path = tmp_path / "invalid_cases.json"
    invalid_path.write_text("{not-valid-json", encoding="utf-8")
    monkeypatch.setattr(cases, "get_settings", lambda: Settings(synthetic_cases_path=invalid_path))
    cases.load_synthetic_cases.cache_clear()

    response = client.get("/cases/CASE-001")

    assert response.status_code == 500
    assert "Synthetic case data file is invalid JSON" in response.json()["detail"]


def test_health_remains_available_when_case_data_is_missing(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    missing_path = tmp_path / "missing_cases.json"
    monkeypatch.setattr(cases, "get_settings", lambda: Settings(synthetic_cases_path=missing_path))
    cases.load_synthetic_cases.cache_clear()

    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
