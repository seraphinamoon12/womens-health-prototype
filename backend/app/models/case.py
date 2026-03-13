from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


SeverityLevel = Literal["none", "mild", "moderate", "severe"]
LifeStage = Literal[
    "early perimenopause",
    "late perimenopause",
    "postmenopause",
    "uncertain transition stage",
]
Phq9SeverityBand = Literal["minimal", "mild", "moderate", "moderately severe", "severe"]
CrisisWorkflowStatus = Literal["routine_review", "urgent_safety_review"]


class Demographics(BaseModel):
    model_config = ConfigDict(extra="forbid")

    age_range: Literal["40-44", "45-49", "50-54", "55-59"]
    life_stage: LifeStage


class SymptomSummary(BaseModel):
    model_config = ConfigDict(extra="forbid")

    vasomotor_symptoms: SeverityLevel
    sleep_issues: SeverityLevel
    mood_symptoms: SeverityLevel
    cycle_changes: str
    additional_notes: list[str] = Field(default_factory=list)


class PHQ9Data(BaseModel):
    model_config = ConfigDict(extra="forbid")

    responses: list[int] = Field(..., min_length=9, max_length=9)
    total_score: int = Field(..., ge=0, le=27)
    severity_band: Phq9SeverityBand
    item_9_positive: bool


class HistoryForDiscussion(BaseModel):
    model_config = ConfigDict(extra="forbid")

    psychiatric_history: list[str]
    menstrual_or_menopause_history: list[str]
    medical_context: list[str]
    current_supports: list[str]
    patient_preferences: list[str]


class GenomicsMarker(BaseModel):
    model_config = ConfigDict(extra="forbid")

    gene: str
    variant: str
    genotype: str
    note: str


class ExploratoryGenomicsPanel(BaseModel):
    model_config = ConfigDict(extra="forbid")

    display_only: Literal[True]
    disclaimer: str
    markers: list[GenomicsMarker]


class SyntheticCase(BaseModel):
    model_config = ConfigDict(extra="forbid")

    case_id: str
    case_label: str
    demographics: Demographics
    presenting_concerns: list[str]
    symptom_summary: SymptomSummary
    phq9: PHQ9Data
    history_for_discussion: HistoryForDiscussion
    exploratory_genomics_panel: ExploratoryGenomicsPanel
    discussion_prompts: list[str]


class PHQ9ScoreResult(BaseModel):
    model_config = ConfigDict(extra="forbid")

    total_score: int = Field(..., ge=0, le=27)
    severity_band: Phq9SeverityBand
    item_9_score: int = Field(..., ge=0, le=3)
    item_9_positive: bool


class CrisisState(BaseModel):
    model_config = ConfigDict(extra="forbid")

    crisis_triggered: bool
    workflow_status: CrisisWorkflowStatus
    reason: str
    clinician_actions: list[str]


class DiscussionSummary(BaseModel):
    model_config = ConfigDict(extra="forbid")

    summary_type: Literal["clinician_discussion_summary"] = "clinician_discussion_summary"
    safety_focus: str
    priority_topics: list[str]
    history_review_topics: list[str]
    clinician_prompts: list[str]
    genomics_note: str
    treatment_recommendations_included: Literal[False] = False


class CaseListItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    case_id: str
    case_label: str
    demographics: Demographics
    presenting_concerns: list[str]
    symptom_summary: SymptomSummary
    phq9: PHQ9ScoreResult
    crisis_state: CrisisState


class CaseDetail(BaseModel):
    model_config = ConfigDict(extra="forbid")

    case_id: str
    case_label: str
    demographics: Demographics
    presenting_concerns: list[str]
    symptom_summary: SymptomSummary
    phq9: PHQ9ScoreResult
    crisis_state: CrisisState
    history_for_discussion: HistoryForDiscussion
    exploratory_genomics_panel: ExploratoryGenomicsPanel
    discussion_summary: DiscussionSummary


class CrisisCaseDetail(BaseModel):
    model_config = ConfigDict(extra="forbid")

    crisis_triggered: Literal[True] = True
    crisis_copy: str
    safety_actions: list[str]
