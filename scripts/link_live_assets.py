#!/usr/bin/env python3
"""Put the World Live Bar, the theme choice and social metadata on every page, and refresh asset versions.

Run it after editing any file in css/ or js/. It can be run any number of times.
"""
import hashlib
import html
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import site_nav  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://sefkanarikan.dk/"
THEME = '<script>try{var t=localStorage.getItem("sefkan_theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>'
# Content Security Policy as a <meta> tag (GitHub Pages cannot send headers).
# Inline scripts/styles stay allowed (the pages use them); everything else is limited:
# scripts, styles, fonts and images only from this site; connections and audio over https
# (Helium talks to the visitor's own https server, radio streams are https); blob:/data: audio for Helium voice;
# no plugins, no <base> hijacking, forms only to this site, http upgraded to https.
CSP = ("default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
       "font-src 'self'; connect-src 'self' https:; media-src 'self' https: blob: data:; manifest-src 'self'; worker-src 'self'; "
       "object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests")
CSP_TAG = f'<meta http-equiv="Content-Security-Policy" content="{CSP}" />'


def with_csp(s):
    s = re.sub(r'\n?  <meta http-equiv="Content-Security-Policy"[^>]*/>', "", s)
    return re.sub(r'(<meta charset="[^"]*" ?/?>)', lambda m: m[1] + "\n  " + CSP_TAG, s, count=1)


pages = sorted(p for p in [*ROOT.glob("*.html"), *ROOT.glob("*/index.html")] if p.name != "offline.html" and not p.name.startswith("google"))
version = lambda f: hashlib.sha256((ROOT / f).read_bytes()).hexdigest()[:8]

# Pages written in Danish whose texts are translated from their own set in data/l10n/ (see js/l10n.js).
TEXT_SETS = {"helium.html": "helium", "toolbox.html": "toolbox"}
LANGS = ("da", "en", "tr")
L10N_V = hashlib.sha256(b"".join(f.read_bytes() for f in sorted((ROOT / "data/l10n").glob("*.json")))).hexdigest()[:8]
OG_LOCALE = {"da": "da_DK", "en": "en_GB", "tr": "tr_TR"}



def alternates(rel, url, plang):
    """hreflang alternates (?lang=da|en|tr, x-default = plain URL) and a tiny early script that
    1) makes ?lang= the visitor's language for every script on the page and
    2) points the canonical at the language version actually shown."""
    links = "".join(f'\n  <link rel="alternate" hreflang="{l}" href="{url}?lang={l}" />' for l in LANGS)
    links += f'\n  <link rel="alternate" hreflang="x-default" href="{url}" />'
    links += f'\n  <meta property="og:locale" content="{OG_LOCALE.get(plang, "en_GB")}" />'
    links += "".join(f'\n  <meta property="og:locale:alternate" content="{OG_LOCALE[l]}" />' for l in LANGS if l != plang)
    # Order: ?lang= in the address, the visitor's saved choice, the browser's languages, English.
    script = ('<script>(function(d){var R=/^(da|en|tr)$/,q=null,s=null,l,i;try{q=new URLSearchParams(location.search).get("lang")}catch(e){}'
              'q=q&&q.toLowerCase();try{s=localStorage.getItem("sefkan_lang")}catch(e){}'
              'l=R.test(q)?q:R.test(s)?s:null;var n=navigator.languages||[navigator.language||""];'
              'for(i=0;!l&&i<n.length;i++){var c=String(n[i]).slice(0,2).toLowerCase();if(R.test(c))l=c}l=l||"en";d.lang=l;'
              'try{localStorage.setItem("sefkan_lang",l)}catch(e){}'
              'if(R.test(q)){var k=document.querySelector(\'link[rel="canonical"]\');if(k)k.href=k.href.split("?")[0]+"?lang="+l}'
              '})(document.documentElement)</script>')
    return links + "\n  " + script


def ldjson(rel, title, about, url):
    """Schema.org data: WebSite + search action and Person on the home page, WebPage elsewhere."""
    import json
    if rel == "index.html":
        data = [{"@context": "https://schema.org", "@type": "WebSite", "name": "Sefkan Arıkan", "url": SITE, "inLanguage": ["da", "en", "tr"],
                 "potentialAction": {"@type": "SearchAction", "target": SITE + "?q={search_term_string}", "query-input": "required name=search_term_string"}},
                {"@context": "https://schema.org", "@type": "Person", "name": "Sefkan Arıkan", "url": SITE, "homeLocation": {"@type": "Place", "name": "Copenhagen, Denmark"},
                 "sameAs": ["https://github.com/FenerHotspur", "https://www.youtube.com/@sjourneydk"]}]
    else:
        data = {"@context": "https://schema.org", "@type": "WebPage", "name": title, "description": about, "url": url,
                "isPartOf": {"@type": "WebSite", "name": "Sefkan Arıkan", "url": SITE}}
    return "\n  <script type=\"application/ld+json\">" + json.dumps(data, ensure_ascii=False).replace("</", "<\\/") + "</script>"


for page in pages:
    s = page.read_text(encoding="utf-8")
    rel = page.relative_to(ROOT).as_posix()
    up = "../" if "/" in rel else "./"
    sets = f' data-set="{TEXT_SETS[rel]}"' if rel in TEXT_SETS else ""
    s = re.sub(r"\n  <!-- live:head -->.*?<!-- /live:head -->", "", s, flags=re.S)
    s = re.sub(r"\n  <!-- live:bar -->.*?<!-- /live:bar -->", "", s, flags=re.S)
    s = re.sub(r"\n?  <!-- live:script -->.*?<!-- /live:script -->", "", s, flags=re.S)
    # The shared navigation (scripts/site_nav.py) goes between site:nav markers, in the page's language.
    plang = (re.search(r'<html lang="(\w+)"', s) or [None, "en"])[1]
    s = re.sub(r"<!-- site:nav( drawer)? -->.*?<!-- /site:nav -->",
               lambda m: f"<!-- site:nav{m[1] or ''} -->" + site_nav.render(rel, plang, "drawer" if m[1] else "bar") + "<!-- /site:nav -->", s, flags=re.S)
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
  <meta property="og:image" content="{SITE}assets/editorial-hero.jpg" />{alternates(rel, url, plang)}
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="stylesheet" href="{up}css/search.css?v={version("css/search.css")}" />
  <link rel="stylesheet" href="{up}css/nav.css?v={version("css/nav.css")}" />
  <link rel="stylesheet" href="{up}css/quiet.css?v={version("css/quiet.css")}" />
  <link rel="manifest" href="{up}manifest.webmanifest" />
  <meta name="theme-color" content="#FFFFFF" />
  <link rel="apple-touch-icon" href="{up}assets/icon-192.png" />{ldjson(rel, title, about, url)}
  <!-- /live:head -->'''
    s = s.replace("\n</head>", head + "\n</head>", 1)
    bar = '\n  <!-- live:bar --><div class="wl" id="world-live" role="region" aria-label="World Live"></div><!-- /live:bar -->'
    anchor = re.search(r'<a class="skip-link[^"]*".*?</a>', s) or re.search(r"<body[^>]*>", s)
    s = s[:anchor.end()] + bar + s[anchor.end():]
    s = s.replace("\n</body>", f'\n  <!-- live:script --><script src="{up}js/l10n.js?v={version("js/l10n.js")}" data-v="{L10N_V}"{sets}></script><script src="{up}js/live.js?v={version("js/live.js")}"></script><script src="{up}js/nav.js?v={version("js/nav.js")}" defer></script><script src="{up}js/search.js?v={version("js/search.js")}" defer></script><script src="{up}js/pwa.js?v={version("js/pwa.js")}" defer></script><!-- /live:script -->\n</body>', 1)
    # A content hash on every stylesheet and script: cached files never run with a newer page.
    s = re.sub(r'(["/])((?:css|js)/[\w.-]+\.(?:css|js))(?:\?v=\w+)?"', lambda m: f'{m[1]}{m[2]}?v={version(m[2])}"', s)
    page.write_text(with_csp(s), encoding="utf-8")

index = [p.relative_to(ROOT).as_posix() for p in pages if 'content="noindex"' not in p.read_text(encoding="utf-8")]
entries = []
for rel in index:
    loc = SITE + rel.removesuffix("index.html")
    alts = "".join(f'    <xhtml:link rel="alternate" hreflang="{l}" href="{loc}?lang={l}"/>\n' for l in LANGS) + f'    <xhtml:link rel="alternate" hreflang="x-default" href="{loc}"/>\n'
    for variant in [loc] + [f"{loc}?lang={l}" for l in LANGS]:
        entries.append(f"  <url><loc>{html.escape(variant)}</loc>\n{alts.replace('&', '&amp;')}  </url>\n")
(ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "".join(entries) + "</urlset>\n")
print(f"{len(pages)} pages linked, {len(index)} pages / {len(entries)} URLs in sitemap.xml")
