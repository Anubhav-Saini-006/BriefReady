"""Pydantic schemas for request and response payloads."""

from typing import List, Literal
from pydantic import BaseModel, Field


CategoryType = Literal[
    "deliverable",
    "feature",
    "constraint",
    "date",
    "responsibility",
    "context",
    "other",
]
UnclearKindType = Literal["ambiguity", "conflict"]
DeliverableStatusType = Literal["confirmed", "to_be_confirmed"]
PriorityType = Literal["high", "medium"]


class AnalyzeRequest(BaseModel):
    """Incoming project request analysis payload."""

    project_request: str = Field(
        ...,
        max_length=50000,
        description="Raw client project request text",
    )


class ConfirmedRequirement(BaseModel):
    """Explicit requirement supported by exact evidence from the original request."""

    id: str
    title: str
    description: str
    evidence: str
    category: CategoryType = "other"


class UnclearRequirement(BaseModel):
    """Vague, ambiguous, or contradictory wording found in the request."""

    id: str
    title: str
    evidence: str
    reason: str
    question: str
    kind: UnclearKindType = "ambiguity"


class MissingInformation(BaseModel):
    """Important project decision omitted from the original request."""

    id: str
    title: str
    reason: str
    question: str


class DeliverableItem(BaseModel):
    """Checklist deliverable item marked confirmed or to be confirmed."""

    id: str
    title: str
    status: DeliverableStatusType = "to_be_confirmed"


class ClientQuestion(BaseModel):
    """Prioritised clarification question for the client."""

    id: str
    question: str
    priority: PriorityType = "medium"
    related_to: str = ""


class ProjectBriefDraft(BaseModel):
    """Structured editable brief draft built strictly from validated findings."""

    overview: str
    confirmed_scope: List[str] = Field(default_factory=list)
    constraints_and_responsibilities: List[str] = Field(default_factory=list)
    open_decisions: List[str] = Field(default_factory=list)


class AnalyzeResponse(BaseModel):
    """Validated structured analysis response returned to the frontend."""

    original_request: str
    project_summary: str
    confirmed_requirements: List[ConfirmedRequirement] = Field(default_factory=list)
    unclear_requirements: List[UnclearRequirement] = Field(default_factory=list)
    missing_information: List[MissingInformation] = Field(default_factory=list)
    deliverables: List[DeliverableItem] = Field(default_factory=list)
    client_questions: List[ClientQuestion] = Field(default_factory=list)
    brief: ProjectBriefDraft
    model_used: str
    validation_warnings: List[str] = Field(default_factory=list)


class HealthResponse(BaseModel):
    """API health status response."""

    status: str
    groq_configured: bool
    model: str
