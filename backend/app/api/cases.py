import json
from functools import lru_cache

from fastapi import APIRouter, HTTPException
from pydantic import ValidationError

from app.core.config import get_settings
from app.models.case import CaseDetail, CaseListItem, CrisisCaseDetail, SyntheticCase
from app.services.crisis import detect_crisis
from app.services.discussion import generate_discussion_summary
from app.services.phq9 import score_phq9

router = APIRouter(prefix="/cases", tags=["cases"])


class CaseDataLoadError(RuntimeError):
    """Raised when synthetic case data cannot be loaded safely."""


@lru_cache(maxsize=1)
def load_synthetic_cases() -> list[SyntheticCase]:
    settings = get_settings()
    try:
        with settings.synthetic_cases_path.open("r", encoding="utf-8") as file_obj:
            raw_cases = json.load(file_obj)
    except FileNotFoundError as exc:
        raise CaseDataLoadError(
            f"Synthetic case data file is missing: {settings.synthetic_cases_path}"
        ) from exc
    except json.JSONDecodeError as exc:
        raise CaseDataLoadError(
            f"Synthetic case data file is invalid JSON: {settings.synthetic_cases_path}"
        ) from exc

    try:
        return [SyntheticCase.model_validate(raw_case) for raw_case in raw_cases]
    except ValidationError as exc:
        raise CaseDataLoadError("Synthetic case data failed schema validation.") from exc


def get_loaded_cases() -> list[SyntheticCase]:
    try:
        return load_synthetic_cases()
    except CaseDataLoadError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


def build_case_list_item(case: SyntheticCase) -> CaseListItem:
    phq9_result = score_phq9(case.phq9.responses)
    crisis_state = detect_crisis(phq9_result.item_9_score)

    return CaseListItem(
        case_id=case.case_id,
        case_label=case.case_label,
        demographics=case.demographics,
        presenting_concerns=case.presenting_concerns,
        symptom_summary=case.symptom_summary,
        phq9=phq9_result,
        crisis_state=crisis_state,
    )


def build_case_detail(case: SyntheticCase) -> CaseDetail | CrisisCaseDetail:
    phq9_result = score_phq9(case.phq9.responses)
    crisis_state = detect_crisis(phq9_result.item_9_score)

    if crisis_state.crisis_triggered:
        return CrisisCaseDetail(
            crisis_triggered=True,
            crisis_copy=crisis_state.reason,
            safety_actions=crisis_state.clinician_actions,
        )

    discussion_summary = generate_discussion_summary(case, crisis_state)

    return CaseDetail(
        case_id=case.case_id,
        case_label=case.case_label,
        demographics=case.demographics,
        presenting_concerns=case.presenting_concerns,
        symptom_summary=case.symptom_summary,
        phq9=phq9_result,
        crisis_state=crisis_state,
        history_for_discussion=case.history_for_discussion,
        exploratory_genomics_panel=case.exploratory_genomics_panel,
        discussion_summary=discussion_summary,
    )


@router.get("", response_model=list[CaseListItem])
def list_cases() -> list[CaseListItem]:
    return [build_case_list_item(case) for case in get_loaded_cases()]


@router.get("/{case_id}", response_model=CaseDetail | CrisisCaseDetail)
def get_case(case_id: str) -> CaseDetail | CrisisCaseDetail:
    for case in get_loaded_cases():
        if case.case_id == case_id:
            return build_case_detail(case)

    raise HTTPException(status_code=404, detail=f"Synthetic case '{case_id}' was not found.")


@router.post("/reload")
def reload_cases() -> dict[str, str | int]:
    load_synthetic_cases.cache_clear()
    refreshed_cases = get_loaded_cases()
    settings = get_settings()

    return {
        "status": "reloaded",
        "case_count": len(refreshed_cases),
        "data_source": settings.synthetic_cases_path.name,
        "safety_scope": "synthetic only | not for medical decision-making",
    }
