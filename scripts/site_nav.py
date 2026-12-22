"""Shared site navigation: one information architecture for every page.

Four discovery areas (Discover, World, Wellbeing, Learn) plus a quieter "More" for personal
projects, About and the private notebook. Rendered at build time by link_live_assets.py, so every
link is plain, crawlable HTML and works without JavaScript (<details> disclosure). js/nav.js only
adds polish: language switching, closing on Escape/outside click and one-open-at-a-time.

Labels live here once, in EN/DA/TR. The page's own language is rendered; the others ride along in
data attributes so the menu can switch language instantly with the rest of the page.
"""
import html

# (key, {lang: (title, description)}, href from site root)
AREAS = [
    ("discover", {"en": "Discover", "da": "Opdag", "tr": "Keşfet"},
     {"en": "Today, near you", "da": "I dag, tæt på dig", "tr": "Bugün, yakınında"}, [
        ("daily.html", {"en": ("My day", "Weather, today's events and good news for your city"),
                        "da": ("Min dag", "Vejr, dagens begivenheder og gode nyheder for din by"),
                        "tr": ("Günüm", "Şehrin için hava, bugünün etkinlikleri ve iyi haberler")}),
        ("radar/", {"en": ("Daily Radar", "Verified events and sources at a glance"),
                    "da": ("Daglig radar", "Verificerede begivenheder og kilder på ét blik"),
                    "tr": ("Günlük Radar", "Doğrulanmış etkinlikler ve kaynaklar tek bakışta")}),
        ("copenhagen/", {"en": ("Copenhagen", "Concerts, exhibitions and city life"),
                         "da": ("København", "Koncerter, udstillinger og byliv"),
                         "tr": ("Kopenhag", "Konserler, sergiler ve şehir hayatı")}),
        ("culture/", {"en": ("Culture", "Concerts, cinema and video art"),
                      "da": ("Kultur", "Koncerter, film og videokunst"),
                      "tr": ("Kültür", "Konser, sinema ve video sanatı")}),
        ("dating/", {"en": ("Meet people", "Respectful, public ways to meet others"),
                     "da": ("Mød mennesker", "Trygge, offentlige måder at møde andre på"),
                     "tr": ("İnsanlarla tanış", "Başkalarıyla tanışmanın saygılı, açık yolları")}),
    ]),
    ("world", {"en": "World", "da": "Verden", "tr": "Dünya"},
     {"en": "Europe and the world", "da": "Europa og verden", "tr": "Avrupa ve dünya"}, [
        ("index.html#today", {"en": ("The world today", "Good news from named sources, updated every few hours"),
                              "da": ("Verden i dag", "Gode nyheder fra navngivne kilder, opdateret løbende"),
                              "tr": ("Bugün dünya", "Adı belli kaynaklardan iyi haberler, sık güncellenir")}),
        ("daily.html#guide", {"en": ("Nordic city guide", "Services, libraries, repair and meeting places in six cities"),
                              "da": ("Nordisk byguide", "Tjenester, biblioteker, reparation og mødesteder i seks byer"),
                              "tr": ("İskandinav şehir rehberi", "Altı şehirde hizmetler, kütüphaneler, tamir ve buluşma yerleri")}),
        ("daily.html#weather", {"en": ("Nordic weather", "Copenhagen, Aarhus, Malmö, Stockholm, Oslo, Helsinki"),
                                "da": ("Vejret i Norden", "København, Aarhus, Malmö, Stockholm, Oslo, Helsinki"),
                                "tr": ("İskandinav hava durumu", "Kopenhag, Aarhus, Malmö, Stockholm, Oslo, Helsinki")}),
    ]),
    ("wellbeing", {"en": "Wellbeing", "da": "Trivsel", "tr": "İyi Oluş"},
     {"en": "Calm, practical care", "da": "Ro og praktisk omsorg", "tr": "Sakin, pratik özen"}, [
        ("wellbeing.html", {"en": ("Well-being guide", "Evidence-based guides with clear safety limits"),
                            "da": ("Trivselsguide", "Evidensbaserede guider med klare sikkerhedsgrænser"),
                            "tr": ("İyi oluş rehberi", "Net güvenlik sınırlarıyla kanıta dayalı rehberler")}),
        ("toolbox.html", {"en": ("Mental toolbox", "Private journals and thought tools (in Danish)"),
                          "da": ("Mental værktøjskasse", "Private dagbøger og tankeværktøjer"),
                          "tr": ("Zihinsel alet çantası", "Gizli günlükler ve düşünce araçları (Danca)")}),
        ("helium.html", {"en": ("Talk with Helium", "Optional voice companion — an AI, not a psychologist"),
                         "da": ("Tal med Helium", "Valgfri stemmemakker — en AI, ikke en psykolog"),
                         "tr": ("Helium ile konuş", "İsteğe bağlı sesli yardımcı — bir YZ, psikolog değil")}),
    ]),
    ("learn", {"en": "Learn", "da": "Lær", "tr": "Öğren"},
     {"en": "Ideas, practice and skills", "da": "Idéer, praksis og færdigheder", "tr": "Fikirler, pratik ve beceriler"}, [
        ("mind.html", {"en": ("Human Mind", "Great thinkers, guided exercises and a daily practice"),
                       "da": ("Menneskets sind", "Store tænkere, guidede øvelser og daglig praksis"),
                       "tr": ("İnsan Zihni", "Büyük düşünürler, rehberli egzersizler ve günlük pratik")}),
        ("kung-fu/", {"en": ("Kung Fu & Wing Tsun", "History, principles and mindful training"),
                      "da": ("Kung Fu & Wing Tsun", "Historie, principper og nærværende træning"),
                      "tr": ("Kung Fu & Wing Tsun", "Tarih, ilkeler ve bilinçli antrenman")}),
        ("ai/", {"en": ("AI dataset search", "Find open datasets and configure search"),
                 "da": ("AI-datasøgning", "Find åbne datasæt og indstil søgning"),
                 "tr": ("YZ veri seti arama", "Açık veri setleri bul ve aramayı ayarla")}),
    ]),
    ("more", {"en": "More", "da": "Mere", "tr": "Daha"},
     {"en": "Personal", "da": "Personligt", "tr": "Kişisel"}, [
        ("index.html#identity", {"en": ("About Sefkan", "Who is behind this site"),
                                 "da": ("Om Sefkan", "Hvem står bag siden"),
                                 "tr": ("Sefkan hakkında", "Bu sitenin arkasındaki kişi")}),
        ("index.html#observatory", {"en": ("Projects & code", "Open-source work on GitHub"),
                                    "da": ("Projekter & kode", "Open source-arbejde på GitHub"),
                                    "tr": ("Projeler & kod", "GitHub'daki açık kaynak çalışmalar")}),
        ("index.html#notebook", {"en": ("Private notebook", "Notes stored only in your browser"),
                                 "da": ("Privat notesbog", "Noter gemt kun i din browser"),
                                 "tr": ("Özel not defteri", "Yalnızca tarayıcında saklanan notlar")}),
        ("https://github.com/FenerHotspur/sefkan-arikan/blob/main/docs/SOURCE_REGISTRY.md",
         {"en": ("Sources & privacy", "Where every piece of data comes from"),
          "da": ("Kilder & privatliv", "Hvor alle data kommer fra"),
          "tr": ("Kaynaklar & gizlilik", "Her verinin nereden geldiği")}),
    ]),
]
UI = {"menu": {"en": "Menu", "da": "Menu", "tr": "Menü"}, "search": {"en": "Search", "da": "Søg", "tr": "Ara"},
      "site": {"en": "Site", "da": "Hjemmeside", "tr": "Site"}, "here": {"en": "On this page", "da": "På denne side", "tr": "Bu sayfada"}}

LANGS = ("en", "da", "tr")
CHEV = '<svg class="sn-c" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>'
SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="M15.7 15.7l5.3 5.3"/></svg>'


def _q(s):
    return html.escape(s, quote=True)


def _t(d, lang, tag="span", cls=""):
    """A label rendered in `lang` that carries all three languages for js/nav.js."""
    attrs = "".join(f' data-{l}="{_q(d[l])}"' for l in LANGS)
    c = f' class="{cls}"' if cls else ""
    return f"<{tag}{c}{attrs}>{html.escape(d.get(lang, d['en']))}</{tag}>"


def _href(target, up):
    return target if target.startswith("https://") else up + target


def _is_current(target, rel):
    page = target.split("#")[0]
    page = page if page.endswith(".html") else page + "index.html"
    return "#" not in target and page == rel


def _items(items, lang, up, rel):
    out = []
    for target, labels in items:
        title = {l: labels[l][0] for l in LANGS}
        desc = {l: labels[l][1] for l in LANGS}
        cur = ' aria-current="page"' if _is_current(target, rel) else ""
        ext = ' target="_blank" rel="noopener"' if target.startswith("https://") else ""
        out.append(f'<li><a class="sn-i" href="{_q(_href(target, up))}"{cur}{ext}>{_t(title, lang, "b")}{_t(desc, lang)}</a></li>')
    return "".join(out)


def render(rel, lang, variant="bar"):
    """variant 'bar': desktop disclosures + compact mobile menu. 'drawer': stacked list for an existing drawer."""
    up = "../" if "/" in rel else "./"
    lang = lang if lang in LANGS else "en"
    stacked = "".join(
        f'<section class="sn-s-g">{_t(label, lang, "p", "sn-s-h")}<ul>{_items(items, lang, up, rel)}</ul></section>'
        for _, label, _k, items in AREAS)
    if variant == "drawer":
        return f'<nav class="sn sn-drawer" aria-label="{_q(UI["site"][lang])}">{stacked}</nav>'
    groups = []
    for key, label, kicker, items in AREAS:
        active = " is-active" if any(_is_current(t, rel) for t, _ in items) else ""
        groups.append(
            f'<li class="sn-g sn-{key}{active}"><details><summary>{_t(label, lang)}{CHEV}</summary>'
            f'<div class="sn-p">{_t(kicker, lang, "p", "sn-k")}<ul>{_items(items, lang, up, rel)}</ul></div></details></li>')
    return (f'<nav class="sn" aria-label="{_q(UI["site"][lang])}"><ul class="sn-bar">{"".join(groups)}</ul>'
            f'<button type="button" class="sn-q" data-gsearch aria-label="{_q(UI["search"][lang])} (/)" data-al-en="Search (/)" data-al-da="Søg (/)" data-al-tr="Ara (/)">{SEARCH}{_t(UI["search"], lang)}<kbd>/</kbd></button>'
            f'<details class="sn-m"><summary>{_t(UI["menu"], lang)}{CHEV}</summary><div class="sn-sheet">{stacked}</div></details></nav>')
