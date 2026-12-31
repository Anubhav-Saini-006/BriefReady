"""Text normalization and exact evidence verification utilities."""

import re
from typing import List, Optional, Tuple


_QUOTE_PAIRS = (
    ('"', '"'),
    ("'", "'"),
    ("`", "`"),
    ("“", "”"),
    ("‘", "’"),
)


def strip_wrapping_quotes(text: str) -> str:
    """Remove matching outer quote characters if the model wrapped an excerpt."""
    cleaned = text.strip()
    changed = True
    while changed and len(cleaned) >= 2:
        changed = False
        for left, right in _QUOTE_PAIRS:
            if cleaned.startswith(left) and cleaned.endswith(right):
                cleaned = cleaned[len(left) : len(cleaned) - len(right)].strip()
                changed = True
                break
    return cleaned


def _normalize_with_index_map(text: str) -> Tuple[str, List[int]]:
    """Collapse whitespace runs to single spaces while tracking original char indices."""
    norm_chars: List[str] = []
    index_map: List[int] = []
    in_space = True

    for idx, ch in enumerate(text):
        if ch.isspace():
            if not in_space:
                norm_chars.append(" ")
                index_map.append(idx)
                in_space = True
        else:
            norm_chars.append(ch)
            index_map.append(idx)
            in_space = False

    if norm_chars and norm_chars[-1] == " ":
        norm_chars.pop()
        index_map.pop()

    return "".join(norm_chars), index_map


def find_exact_evidence(original_text: str, candidate: Optional[str]) -> Optional[str]:
    """Verify that candidate evidence appears in original_text and return the exact slice.

    Checks:
    1. Direct exact substring match.
    2. Whitespace-normalized substring match (case-sensitive, then case-insensitive),
       returning the exact unmodified substring from original_text.
    Returns None if no verifiable match exists.
    """
    if not original_text or not candidate:
        return None

    cleaned = strip_wrapping_quotes(candidate)
    if len(cleaned) < 2:
        return None

    # Ignore pure punctuation/ellipsis
    if not re.search(r"[A-Za-z0-9]", cleaned):
        return None

    if cleaned in original_text:
        return cleaned

    orig_norm, orig_map = _normalize_with_index_map(original_text)
    cand_norm, _ = _normalize_with_index_map(cleaned)
    if len(cand_norm) < 2:
        return None

    pos = orig_norm.find(cand_norm)
    if pos == -1:
        pos = orig_norm.lower().find(cand_norm.lower())

    if pos != -1:
        end_pos = pos + len(cand_norm) - 1
        start_orig = orig_map[pos]
        end_orig = orig_map[end_pos] + 1
        matched_slice = original_text[start_orig:end_orig].strip()
        if matched_slice:
            return matched_slice

    return None
