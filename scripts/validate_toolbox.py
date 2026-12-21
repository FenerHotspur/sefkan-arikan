#!/usr/bin/env python3
"""Validate data/mental_toolbox.json: governance fields, evidence labels, HTTPS sources, structure."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GOVERNANCE = ("author_attribution", "last_reviewed", "review_status", "correction_history")


def main() -> int:
    d = json.loads((ROOT / "data" / "mental_toolbox.json").read_text(encoding="utf-8"))
    assert d.get("safety_notice"), "Missing safety_notice"
    assert len(d["diaries"]) == 3, "Expected 3 diaries"
    assert len(d["qigong"]["positions"]) == 8, "Expected 8 qigong positions"

    entries = [*d["diaries"], *d["thinking"], *d["mentors"], *d["drive"], d["cookie_jar"], d["qigong"]]
    seen = set()
    for x in entries:
        eid = x.get("id")
        assert eid and eid not in seen, f"Duplicate/missing id: {eid}"
        seen.add(eid)
        assert x.get("evidence") in {"A", "B", "C", "D", "E"}, f"Invalid evidence on {eid}"
        assert x.get("limit"), f"Missing limit on {eid}"
        for key in ("source_url", "source2_url"):
            if key == "source_url" or key in x:
                assert str(x.get(key, "")).startswith("https://"), f"Non-HTTPS {key} on {eid}"
        for field in GOVERNANCE:
            assert x.get(field), f"Missing governance field {field} on {eid}"

    for x in [*d["diaries"], *d["mentors"]]:
        ids = [f["id"] for f in x.get("fields", [])]
        assert ids and len(ids) == len(set(ids)) and "date" not in ids, f"Missing/duplicate note fields on {x['id']}"

    page = (ROOT / "toolbox.html").read_text(encoding="utf-8")
    assert "tel:112" in page and "70 201 201" in page, "Missing Danish crisis numbers in toolbox.html"
    print(f"OK mental_toolbox.json: {len(entries)} governed entries")
    return 0


if __name__ == "__main__":
    sys.exit(main())
