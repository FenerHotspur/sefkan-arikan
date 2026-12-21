#!/usr/bin/env python3
"""Validate data/wellbeing_library.json governance, evidence labels, HTTPS URLs, and safety resources."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VALID_EVIDENCE = {"A", "B", "C", "D", "E"}
REQUIRED_GOV_FIELDS = ["author_attribution", "last_reviewed", "review_status", "correction_history"]


def main() -> int:
    p = ROOT / "data" / "wellbeing_library.json"
    d = json.loads(p.read_text(encoding="utf-8"))

    assert d.get("governance_note"), "Missing governance_note"
    sections = d.get("sections", [])
    assert len(sections) == 10, f"Expected 10 core sections, got {len(sections)}"

    seen = set()
    for sec in sections:
        sid = sec.get("id")
        assert sid and sid not in seen, f"Duplicate/missing section id: {sid}"
        seen.add(sid)
        assert sec.get("evidence") in VALID_EVIDENCE, f"Invalid evidence code on {sid}"
        assert str(sec.get("source_url", "")).startswith("https://"), f"Non-HTTPS source on {sid}"
        for field in REQUIRED_GOV_FIELDS:
            assert sec.get(field), f"Missing governance field {field} on {sid}"

    assert len(d.get("kindness_prompts", [])) >= 7, "Need at least 7 kindness prompts"
    has_tr_112 = any("112" in r.get("detail", "") and "Türkiye" in r.get("name", "") for r in d.get("resources", []))
    assert has_tr_112, "Missing Türkiye 112 resource"

    print(f"OK wellbeing_library.json: {len(sections)} governed sections, {len(d['kindness_prompts'])} kindness prompts, {len(d['resources'])} resources")
    return 0


if __name__ == "__main__":
    sys.exit(main())
