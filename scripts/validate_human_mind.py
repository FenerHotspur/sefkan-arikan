#!/usr/bin/env python3
"""Validate data/human_mind_library.json integrity, HTTPS sources, and safety notice."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VALID_EVIDENCE = {"A", "B", "C", "D", "E"}


def main() -> int:
    p = ROOT / "data" / "human_mind_library.json"
    d = json.loads(p.read_text(encoding="utf-8"))

    assert d.get("safety_notice"), "Missing safety_notice"
    assert len(d.get("pillars", [])) == 6, "Expected 6 pillars"
    assert len(d.get("evidence_levels", [])) == 5, "Expected 5 evidence levels (A-E)"
    assert len(d.get("journeys", [])) == 8, "Expected 8 learning journeys"

    seen_minds = set()
    for m in d.get("minds", []):
        mid = m.get("id")
        assert mid and mid not in seen_minds, f"Duplicate/missing mind id: {mid}"
        seen_minds.add(mid)
        assert m.get("evidence") in VALID_EVIDENCE, f"Invalid evidence level for {mid}"
        assert str(m.get("source_url", "")).startswith("https://"), f"Non-HTTPS source for {mid}"

    seen_ex = set()
    for ex in d.get("exercises", []):
        eid = ex.get("id")
        assert eid and eid not in seen_ex, f"Duplicate/missing exercise id: {eid}"
        seen_ex.add(eid)
        assert ex.get("evidence") in VALID_EVIDENCE, f"Invalid evidence for {eid}"
        assert str(ex.get("source_url", "")).startswith("https://"), f"Non-HTTPS source for {eid}"

    has_tr_112 = any(c.get("country") == "Türkiye" and "112" in c.get("number", "") for c in d.get("crisis_support", []))
    assert has_tr_112, "Missing Türkiye 112 crisis resource"

    print(f"OK human_mind_library.json: 6 pillars, {len(seen_minds)} minds, {len(seen_ex)} exercises, 8 journeys, {len(d['crisis_support'])} crisis resources")
    return 0


if __name__ == "__main__":
    sys.exit(main())
