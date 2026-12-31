"""Backend validation and evidence verification for AI analysis output."""

from typing import Any, Dict, List, Set

from app.schemas.analysis import (
    AnalyzeResponse,
    ClientQuestion,
    ConfirmedRequirement,
    DeliverableItem,
    MissingInformation,
    ProjectBriefDraft,
    UnclearRequirement,
)
from app.utils.text_utils import find_exact_evidence

_ALLOWED_CATEGORIES: Set[str] = {
    "deliverable",
    "feature",
    "constraint",
    "date",
    "responsibility",
    "context",
    "other",
}


def _clean_str(value: Any, default: str = "") -> str:
    if isinstance(value, str):
        return value.strip()
    if value is None:
        return default
    return str(value).strip()


def _clean_str_list(value: Any) -> List[str]:
    if not isinstance(value, list):
        return []
    result: List[str] = []
    for item in value:
        text = _clean_str(item)
        if text:
            result.append(text)
    return result


def validate_and_normalize_analysis(
    raw_data: Dict[str, Any],
    original_request: str,
    model_used: str,
) -> AnalyzeResponse:
    """Validate raw AI JSON, verify every evidence quote against original_request,
    and ensure unresolved details are never falsely elevated to confirmed status.
    """
    if not isinstance(raw_data, dict):
        raise ValueError("AI output must be a JSON object.")

    warnings: List[str] = []

    # 1. Confirmed requirements (must have verified exact evidence)
    confirmed_items: List[ConfirmedRequirement] = []
    raw_confirmed = raw_data.get("confirmed_requirements")
    if isinstance(raw_confirmed, list):
        for idx, item in enumerate(raw_confirmed, start=1):
            if not isinstance(item, dict):
                continue
            title = _clean_str(item.get("title"))
            description = _clean_str(item.get("description")) or title
            raw_evidence = _clean_str(item.get("evidence"))
            verified_evidence = find_exact_evidence(original_request, raw_evidence)
            if not title:
                continue
            if not verified_evidence:
                warnings.append(
                    f"Removed unverified confirmed item '{title}' because its evidence quote did not match the original request."
                )
                continue
            category = _clean_str(item.get("category"), "other").lower()
            if category not in _ALLOWED_CATEGORIES:
                category = "other"
            confirmed_items.append(
                ConfirmedRequirement(
                    id=f"conf-{len(confirmed_items) + 1}",
                    title=title,
                    description=description,
                    evidence=verified_evidence,
                    category=category,  # type: ignore[arg-type]
                )
            )

    # 2. Unclear requirements (must have verified exact evidence; otherwise downgrade/drop)
    unclear_items: List[UnclearRequirement] = []
    downgraded_missing: List[MissingInformation] = []
    raw_unclear = raw_data.get("unclear_requirements")
    if isinstance(raw_unclear, list):
        for item in raw_unclear:
            if not isinstance(item, dict):
                continue
            title = _clean_str(item.get("title"))
            reason = _clean_str(item.get("reason"))
            question = _clean_str(item.get("question"))
            raw_evidence = _clean_str(item.get("evidence"))
            kind = _clean_str(item.get("kind"), "ambiguity").lower()
            if kind not in {"ambiguity", "conflict"}:
                kind = "ambiguity"
            if not title or not reason:
                continue
            verified_evidence = find_exact_evidence(original_request, raw_evidence)
            if not verified_evidence:
                if question:
                    downgraded_missing.append(
                        MissingInformation(
                            id=f"miss-dg-{len(downgraded_missing) + 1}",
                            title=title,
                            reason=reason,
                            question=question,
                        )
                    )
                    warnings.append(
                        f"Moved '{title}' to Missing Information because no exact evidence quote matched the original request."
                    )
                else:
                    warnings.append(
                        f"Removed unverified unclear item '{title}' because its evidence quote did not match the original request."
                    )
                continue
            unclear_items.append(
                UnclearRequirement(
                    id=f"unc-{len(unclear_items) + 1}",
                    title=title,
                    evidence=verified_evidence,
                    reason=reason,
                    question=question or f"Could you clarify what you mean by '{verified_evidence}'?",
                    kind=kind,  # type: ignore[arg-type]
                )
            )

    # 3. Missing information (never carries fabricated evidence)
    missing_items: List[MissingInformation] = []
    seen_missing_titles: Set[str] = set()
    raw_missing = raw_data.get("missing_information")
    combined_missing = (raw_missing if isinstance(raw_missing, list) else []) + [
        {
            "title": m.title,
            "reason": m.reason,
            "question": m.question,
        }
        for m in downgraded_missing
    ]
    for item in combined_missing:
        if not isinstance(item, dict):
            continue
        title = _clean_str(item.get("title"))
        reason = _clean_str(item.get("reason"))
        question = _clean_str(item.get("question"))
        if not title or not reason:
            continue
        key = title.lower()
        if key in seen_missing_titles:
            continue
        seen_missing_titles.add(key)
        missing_items.append(
            MissingInformation(
                id=f"miss-{len(missing_items) + 1}",
                title=title,
                reason=reason,
                question=question or f"Could you clarify the details for {title.lower()}?",
            )
        )

    # 4. Deliverables checklist
    deliverable_items: List[DeliverableItem] = []
    seen_deliverables: Set[str] = set()
    raw_deliverables = raw_data.get("deliverables")
    if isinstance(raw_deliverables, list):
        for item in raw_deliverables:
            if not isinstance(item, dict):
                continue
            title = _clean_str(item.get("title"))
            status = _clean_str(item.get("status"), "to_be_confirmed").lower()
            if status not in {"confirmed", "to_be_confirmed"}:
                status = "to_be_confirmed"
            if not title:
                continue
            # Guard: if no confirmed requirements survived validation, never allow confirmed deliverables
            if status == "confirmed" and not confirmed_items:
                status = "to_be_confirmed"
            key = f"{title.lower()}::{status}"
            if key in seen_deliverables:
                continue
            seen_deliverables.add(key)
            deliverable_items.append(
                DeliverableItem(
                    id=f"del-{len(deliverable_items) + 1}",
                    title=title,
                    status=status,  # type: ignore[arg-type]
                )
            )

    if not deliverable_items and confirmed_items:
        for conf in confirmed_items:
            if conf.category in {"deliverable", "feature"}:
                deliverable_items.append(
                    DeliverableItem(
                        id=f"del-{len(deliverable_items) + 1}",
                        title=conf.title,
                        status="confirmed",
                    )
                )

    # 5. Prioritised client questions (deduplicated, high priority first)
    questions: List[ClientQuestion] = []
    seen_questions: Set[str] = set()
    raw_questions = raw_data.get("client_questions")
    if isinstance(raw_questions, list):
        for item in raw_questions:
            if not isinstance(item, dict):
                continue
            q_text = _clean_str(item.get("question"))
            if not q_text:
                continue
            norm_q = q_text.lower().rstrip("?.! ")
            if norm_q in seen_questions:
                continue
            seen_questions.add(norm_q)
            priority = _clean_str(item.get("priority"), "medium").lower()
            if priority not in {"high", "medium"}:
                priority = "medium"
            related_to = _clean_str(item.get("related_to"))
            questions.append(
                ClientQuestion(
                    id=f"q-{len(questions) + 1}",
                    question=q_text,
                    priority=priority,  # type: ignore[arg-type]
                    related_to=related_to,
                )
            )

    # Sort high priority first while preserving relative order, and keep up to 7 concise questions
    questions.sort(key=lambda q: 0 if q.priority == "high" else 1)
    questions = questions[:7]
    for idx, q in enumerate(questions, start=1):
        q.id = f"q-{idx}"

    # 6. Project summary & brief draft
    project_summary = _clean_str(raw_data.get("project_summary"))
    if not project_summary:
        if confirmed_items:
            project_summary = f"Project brief analysis identifying {len(confirmed_items)} confirmed requirement(s), {len(unclear_items)} unclear item(s), and {len(missing_items)} missing decision(s)."
        else:
            project_summary = "Preliminary review of a project request requiring clarification before scope is confirmed."

    raw_brief = raw_data.get("brief") if isinstance(raw_data.get("brief"), dict) else {}
    overview = _clean_str(raw_brief.get("overview")) or project_summary
    confirmed_scope = _clean_str_list(raw_brief.get("confirmed_scope"))
    if not confirmed_scope and confirmed_items:
        confirmed_scope = [f"{c.title}: {c.description}" for c in confirmed_items]

    constraints = _clean_str_list(raw_brief.get("constraints_and_responsibilities"))
    if not constraints:
        explicit_constraints = [
            f"{c.title}: {c.description}"
            for c in confirmed_items
            if c.category in {"constraint", "date", "responsibility"}
        ]
        constraints = explicit_constraints if explicit_constraints else ["Deadline, budget, and responsibilities: To be confirmed"]

    open_decisions = _clean_str_list(raw_brief.get("open_decisions"))
    if not open_decisions:
        open_decisions = [u.title for u in unclear_items] + [m.title for m in missing_items]

    brief = ProjectBriefDraft(
        overview=overview,
        confirmed_scope=confirmed_scope,
        constraints_and_responsibilities=constraints,
        open_decisions=open_decisions,
    )

    return AnalyzeResponse(
        original_request=original_request,
        project_summary=project_summary,
        confirmed_requirements=confirmed_items,
        unclear_requirements=unclear_items,
        missing_information=missing_items,
        deliverables=deliverable_items,
        client_questions=questions,
        brief=brief,
        model_used=model_used,
        validation_warnings=warnings,
    )
