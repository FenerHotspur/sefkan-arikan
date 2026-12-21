#!/usr/bin/env python3
"""Put the World Live Bar, the theme choice and social metadata on every page, and refresh asset versions.

Run it after editing any file in css/ or js/. It can be run any number of times.
"""
import hashlib
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://fenerhotspur.github.io/sefkan-arikan/"
THEME = '<script>try{var t=localStorage.getItem("sefkan_theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>'
pages = sorted([*ROOT.glob("*.html"), *ROOT.glob("*/index.html")])
version = lambda f: hashlib.sha256((ROOT / f).read_bytes()).hexdigest()[:8]

for page in pages:
    s = page.read_text(encoding="utf-8")
    rel = page.relative_to(ROOT).as_posix()
    up = "../" if "/" in rel else "./"
    s = re.sub(r"\n  <!-- live:head -->.*?<!-- /live:head -->", "", s, flags=re.S)
    s = re.sub(r"\n  <!-- live:bar -->.*?<!-- /live:bar -->", "", s, flags=re.S)
    s = re.sub(r"\n?  <!-- live:script -->.*?<!-- /live:script -->", "", s, flags=re.S)
    title = html.unescape(re.search(r"<title>(.*?)</title>", s, re.S)[1])
    about = html.unescape(re.search(r'name="description" content="([^"]*)"', s)[1])
    url = SITE + rel.removesuffix("index.html")
    q = lambda x: html.escape(x, quote=True)
    head = f'''
  <!-- live:head -->
  {THEME}
  <link rel="stylesheet" href="{up}css/live.css?v={version("css/live.css")}" />
  <link rel="canonical" href="{url}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Sefkan Arıkan" />
  <meta property="og:title" content="{q(title)}" />
  <meta property="og:description" content="{q(about)}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:image" content="{SITE}assets/editorial-hero.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <!-- /live:head -->'''
    s = s.replace("\n</head>", head + "\n</head>", 1)
    bar = '\n  <!-- live:bar --><div class="wl" id="world-live" role="region" aria-label="World Live"></div><!-- /live:bar -->'
    anchor = re.search(r'<a class="skip-link".*?</a>', s) or re.search(r"<body[^>]*>", s)
    s = s[:anchor.end()] + bar + s[anchor.end():]
    s = s.replace("\n</body>", f'\n  <!-- live:script --><script src="{up}js/live.js?v={version("js/live.js")}"></script><!-- /live:script -->\n</body>', 1)
    # A content hash on every stylesheet and script: cached files never run with a newer page.
    s = re.sub(r'(["/])((?:css|js)/[\w.-]+\.(?:css|js))(?:\?v=\w+)?"', lambda m: f'{m[1]}{m[2]}?v={version(m[2])}"', s)
    page.write_text(s, encoding="utf-8")

index = [p.relative_to(ROOT).as_posix().removesuffix("index.html") for p in pages if 'content="noindex"' not in p.read_text(encoding="utf-8")]
(ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{SITE}{p}</loc></url>\n" for p in index) + "</urlset>\n")
print(f"{len(pages)} pages linked, {len(index)} in sitemap.xml")
