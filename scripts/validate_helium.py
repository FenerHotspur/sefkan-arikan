#!/usr/bin/env python3
"""Validate Helium: profiles, guided sessions, crisis numbers, and that no API keys are committed."""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KEYS = re.compile(r"AIza[0-9A-Za-z_-]{30,}|(?<![A-Za-z0-9])sk-[A-Za-z0-9_-]{20,}|AQ\.[A-Za-z0-9_-]{30,}")


def main() -> int:
    d = json.loads((ROOT / "data" / "helium.json").read_text(encoding="utf-8"))
    assert d.get("review_status") and d.get("author_attribution"), "Missing governance fields"
    for group, fields in (("profiles", ("title", "text", "greeting", "instructions", "style", "gemini_voice", "openai_voice")), ("sessions", ("title", "goal", "steps", "after"))):
        ids = [x["id"] for x in d[group]]
        assert ids and len(ids) == len(set(ids)), f"Duplicate/missing ids in {group}"
        for x in d[group]:
            for f in fields:
                assert x.get(f), f"Missing {f} on {x['id']}"
    for s in d["sessions"]:
        assert all(isinstance(t, str) and t and 0 < p <= 120 for t, p in s["steps"]), f"Invalid steps on {s['id']}"

    prompt = (ROOT / "prompts" / "helium-system-prompt.da.md").read_text(encoding="utf-8")
    page = (ROOT / "helium.html").read_text(encoding="utf-8")
    for text, name in ((prompt, "prompt"), (page, "helium.html")):
        assert "112" in text and "70 201 201" in text, f"Missing crisis numbers in {name}"

    # Browsers cache files for minutes. A content hash keeps the page and its code in step.
    for host, assets in (("helium.html", ("css/helium.css", "js/helium.js")), ("index.html", ("css/editorial.css", "js/editorial.js"))):
        html = (ROOT / host).read_text(encoding="utf-8")
        for name in assets:
            version = hashlib.sha256((ROOT / name).read_bytes()).hexdigest()[:8]
            assert f"{name}?v={version}" in html, f"{host} must load {name}?v={version}"

    for name in subprocess.run(["git", "ls-files", "-co", "--exclude-standard"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.splitlines():
        path = ROOT / name
        if path.suffix in {".jpg", ".png"} or not path.is_file():
            continue
        assert not KEYS.search(path.read_text(encoding="utf-8", errors="ignore")), f"Possible API key in {name}"
    print(f"OK helium.json: {len(d['profiles'])} profiles, {len(d['sessions'])} sessions, no keys in repository")
    return 0


if __name__ == "__main__":
    sys.exit(main())
