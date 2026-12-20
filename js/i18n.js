// SEFKAN ARIKAN — Centralized UTF-8 Localization (EN / TR / DA)
(() => {
  const STORAGE_KEY = "sefkan_lang";
  const SUPPORTED = ["en", "tr", "da"];

  const DICT = {
    en: {
      "skip_content": "Skip to main content",
      "lang_label": "Language selector",
      "nav_aria": "Primary navigation",
      "nav_overview": "Overview",
      "nav_radar": "Daily Radar",
      "nav_copenhagen": "Copenhagen",
      "nav_kungfu": "Kung Fu",
      "nav_culture": "Culture",
      "nav_dating": "Dating & Social",
      "nav_ai": "AI Search",

      "home_title": "Sefkan Arıkan — Autonomous Discovery & Knowledge Ecosystem",
      "home_eyebrow": "Copenhagen · Autonomous GitHub Ecosystem · Light Theme",
      "home_h1": "The Way of the Mind, Culture & Martial Arts",
      "home_lead": "One self-updating repository uniting Copenhagen discovery, traditional Kung Fu research, concerts, cinema, video art, and social activities — powered by verified public sources and GitHub Actions. Every record carries its source URL and last-verified timestamp.",
      "metrics_aria": "Live dataset metrics",
      "stat_active": "Active Records",
      "stat_kungfu": "Kung Fu & Mind Entries",
      "stat_archived": "Archived Expired",
      "stat_updated": "Last Dataset Update",
      "search_placeholder": "Search events, Kung Fu, Copenhagen venues, concerts...",
      "search_aria": "Search ecosystem",
      "filter_aria": "Filter by category",
      "cat_all": "All",
      "cat_all_long": "All Categories",
      "cat_copenhagen": "Copenhagen",
      "cat_culture": "Culture",
      "cat_dating": "Dating & Social",
      "cat_dating_short": "Social",
      "cat_kungfu": "Kung Fu",

      "explore_title": "Explore Modules",
      "explore_meta": "7 Dedicated Sections",
      "badge_directory": "Directory",
      "badge_library": "Library",
      "badge_culture": "Culture",
      "badge_social": "Social",
      "badge_search": "Search",
      "badge_daily": "Daily Report",
      "badge_automation": "Automation",
      "mod_cph_title": "Copenhagen Discovery",
      "mod_cph_desc": "Verified city portals, public event calendars, cultural venues, and everyday activities across København.",
      "mod_cph_foot": "Live dataset",
      "mod_kf_title": "Kung Fu & Mindfulness",
      "mod_kf_desc": "Searchable research library covering Wing Chun, Shaolin history, MBSR, resilience, and Daoist philosophy.",
      "mod_kf_foot": "Source-cited",
      "mod_culture_title": "Concerts, Cinema & Video Art",
      "mod_culture_desc": "Live music venues, Cinemateket film screenings, contemporary art museums, and video-art exhibitions.",
      "mod_culture_foot": "Auto-updated",
      "mod_dating_title": "Dating & Social Discovery",
      "mod_dating_desc": "Low-pressure, respectful social meetups, community gatherings, and date-friendly cultural spots.",
      "mod_dating_foot": "Public groups",
      "mod_ai_title": "Dataset AI Interface",
      "mod_ai_desc": "Transparent client-side query tool across live JSON data, plus documented server-side Ollama/API activation.",
      "mod_ai_foot": "Zero exposed keys",
      "mod_radar_title": "SEFKAN DAILY RADAR",
      "mod_radar_desc": "Daily verified summary of Copenhagen activities, concerts, exhibitions, Kung Fu, and dating-friendly social picks with archive.",
      "mod_radar_foot": "Auto-generated daily",
      "mod_arch_title": "Architecture & Workflows",
      "mod_arch_desc": "Documentation for all 6 GitHub Actions workflows, validation rules, privacy boundaries, and deployment.",
      "mod_arch_foot": "Open docs",
      "open_link": "Open →",
      "read_link": "Read →",

      "recs_title": "Weekly Recommendations",
      "recs_meta_default": "Updated every Sunday via GitHub Actions",
      "recs_loading": "Loading weekly recommendations from data/recommendations.json...",
      "events_title": "Active Events & Verified Sources",
      "events_meta": "Expired dated items auto-filtered & archived",
      "events_loading": "Loading live dataset from data/events.json...",
      "kf_preview_title": "Kung Fu & Mind Knowledge Preview",
      "kf_view_all": "View full library →",
      "kf_loading": "Loading knowledge library from data/kungfu.json...",
      "quick_title": "Quick Dataset Search",
      "quick_meta": "Client-side search across verified public records",
      "quick_desc_prefix": "Search the live public JSON datasets below. For full conversational AI powered by a private backend or local Ollama model, visit the ",
      "quick_desc_link": "AI Search & Configuration",
      "quick_desc_suffix": " page.",
      "quick_placeholder": "Try: Copenhagen, Wing Chun, Louisiana, VEGA, Meetup, MBSR...",
      "quick_btn": "Search Dataset",

      "card_verified": "Verified:",
      "card_evergreen": "Evergreen",
      "card_source": "Source ↗",
      "card_knowledge": "Knowledge Library",
      "card_reference": "Reference ↗",
      "card_official": "Official site ↗",
      "card_verified_venue": "Verified venue",
      "empty_events": "No records matched your search. Try another keyword or select \"All\".",
      "empty_kungfu": "No Kung Fu resources matched your search.",
      "empty_recs": "No weekly recommendations generated yet.",
      "empty_ai": "No direct match in the public dataset for \"{q}\". Try: Copenhagen, Wing Chun, Louisiana, VEGA, Meetup, or MBSR.",
      "recs_updated": "Last updated:",
      "kind_event": "Event/Directory",
      "kind_knowledge": "Knowledge",
      "back_overview": "← Back to Overview",
      "footer_note": "Public data only · Zero API keys in frontend ·",

      "cph_title": "Copenhagen Activity Directory — Sefkan Arıkan",
      "cph_eyebrow": "København · Local Directory",
      "cph_h1": "Copenhagen Activity Directory",
      "cph_lead": "Official event calendars, city walks, cultural landmarks, and verified public feeds for exploring Copenhagen year-round. Automatically checked daily for broken links and expired dates.",
      "cph_placeholder": "Search Copenhagen activities, parks, walking tours, events...",
      "cph_sec_title": "Verified Copenhagen Records",
      "cph_sec_meta": "Source-backed & timestamped",
      "cph_loading": "Loading Copenhagen directory...",

      "culture_title": "Concerts, Cinema & Video Art — Sefkan Arıkan",
      "culture_eyebrow": "Copenhagen · Music, Film & Visual Art",
      "culture_h1": "Concerts, Cinema & Video Art",
      "culture_lead": "Verified cultural institutions across Copenhagen and Greater Copenhagen — live concerts, art-house cinema, contemporary exhibitions, and moving-image works.",
      "culture_placeholder": "Search VEGA, Louisiana, Cinemateket, concerts, film, video art...",
      "culture_sec_title": "Active Cultural Sources & Events",
      "culture_sec_meta": "Filtered to category: culture",
      "culture_loading": "Loading cultural events and directories...",

      "kf_title": "Kung Fu & Mindfulness Library — Sefkan Arıkan",
      "kf_eyebrow": "武 · 禪 · 心 — Knowledge Library",
      "kf_h1": "Kung Fu, Mindfulness & Philosophy",
      "kf_lead": "Source-grounded research notes covering traditional Chinese martial arts history, Wing Chun mechanics, MBSR mindfulness, psychological resilience, and Daoist philosophy. Legends are distinguished from documented historical sources.",
      "kf_placeholder": "Search Wing Chun, Shaolin, MBSR, resilience, Daoism...",
      "kf_sec_title": "Verified Knowledge Records",
      "kf_sec_meta": "Loaded from data/kungfu.json",
      "kf_daily_title": "Daily Practice Reference",
      "kf_daily_meta": "Evidence-aware, non-medical routine",
      "kf_mbsr_title": "The 5-Minute Mindfulness Practice",
      "kf_mbsr_body": "1. Take a comfortable, upright seated posture.<br />2. Bring steady attention to natural breathing.<br />3. Notice passing thoughts without fighting or judging them.<br />4. Gently return focus to the breath.<br />5. Close with one calm moment of reflection.",
      "kf_mbsr_src": "Source: UMass MBSR framework",
      "kf_wc_title": "Core Wing Chun Principles",
      "kf_wc_body": "Prioritize structure over brute force, centerline awareness, relaxed balance, economy of motion, timing, and continuous respectful practice. Treat martial arts training as long-term character development rather than quick performance.",
      "kf_wc_src": "Updated via daily workflow",
      "kf_dif_link": "DIF Directory ↗",

      "ai_title": "AI Dataset Search & Configuration — Sefkan Arıkan",
      "ai_eyebrow": "Transparent Search · Server-Side AI Ready",
      "ai_h1": "Dataset Search & AI Architecture",
      "ai_lead": "This page provides honest, client-side keyword search over the repository's live public JSON datasets. It is not a disguised static chatbot. Full conversational AI requires a private server-side backend or local Ollama endpoint so zero API keys or private personal memories ever enter this public repository.",
      "ai_sec_title": "Search Live Public Datasets",
      "ai_sec_meta": "Queries events.json & kungfu.json",
      "ai_placeholder": "Ask by keyword: Wing Chun, Copenhagen, VEGA, Louisiana, Meetup, MBSR...",
      "ai_btn": "Search",
      "ai_prompt_hint": "Enter a keyword above to search active events, venues, and Kung Fu research entries.",
      "ai_act_title": "Activating Real Conversational AI",
      "ai_act_meta": "Non-sensitive configuration guide",
      "ai_opt_a_title": "Option A — Local Ollama (Free & Private)",
      "ai_opt_a_desc": "Run ollama serve locally on your own machine with a model such as Llama 3 or Mistral. Keep your prompt history and personal memory strictly on disk outside GitHub. Point a local proxy (e.g., FastAPI) at data/events.json and data/kungfu.json for RAG queries.",
      "ai_opt_a_foot": "Zero cost · 100% private",
      "ai_opt_b_title": "Option B — Hosted Serverless Backend",
      "ai_opt_b_desc": "Deploy a minimal serverless endpoint (Cloudflare Workers, Vercel, or Cloud Run) holding your LLM API key in encrypted server secrets. Restrict CORS to your GitHub Pages origin and never commit keys, tokens, or personal health data into public commits or JS files.",
      "ai_opt_b_foot": "Requires user-supplied API key",
      "ai_read_arch": "Read architecture →",

      "dating_title": "Dating Intelligence & Social Discovery — Sefkan Arıkan",
      "dating_eyebrow": "Copenhagen · Respectful Connection & Social Discovery",
      "dating_h1": "Dating Intelligence & Social Discovery",
      "dating_lead": "Grounded dating advice, conversation starters, first-date ideas, social confidence exercises, and verified Copenhagen venues built around mutual interest, consent, honesty, and respect.",
      "dating_placeholder": "Search Bastard Café, Absalon, Meetup, board games, workshops...",
      "dating_venues_title": "Active Dating & Social Venues",
      "dating_venues_meta": "Filtered to category: dating",
      "dating_loading": "Loading social discovery records...",
      "dating_principles_title": "Core Dating Principles",
      "dating_principles_meta": "Consent, clarity & calm confidence",
      "dating_ideas_title": "First-Date Ideas in Copenhagen",
      "dating_ideas_meta": "Shared-attention venues",
      "dating_comm_title": "Conversation Starters & Profile Guidance",
      "dating_comm_meta": "Practical communication",
      "dating_starters_h3": "Natural Conversation Starters",
      "dating_profile_h3": "Profile Presentation Guidance",
      "dating_ex_title": "Social Confidence Exercises",
      "dating_ex_meta": "Grounded, non-manipulative habits",
      "dating_err": "Could not load dating_intelligence.json.",

      "radar_title": "SEFKAN DAILY RADAR — Copenhagen Activities & Reports",
      "radar_eyebrow": "Automated Daily Report · Europe/Copenhagen",
      "radar_h1": "SEFKAN DAILY RADAR",
      "radar_lead": "Daily curated summary of verified Copenhagen activities, exhibitions, concerts, alternative music, cinema, Kung Fu resources, workshops, and dating-friendly social gatherings. Every recommendation carries its official source link.",
      "radar_stat_total": "Active Verified",
      "radar_stat_new": "New Discoveries",
      "radar_stat_soon": "Today / Next 7 Days",
      "radar_stat_ahead": "Plan Ahead",
      "radar_loading_meta": "Loading latest daily radar report...",
      "radar_sec_title": "Latest Report Sections",
      "radar_sec_meta": "Source-backed · Notification-ready",
      "radar_loading_sec": "Loading sections from data/radar_latest.json...",
      "radar_arch_title": "Daily Report Archive",
      "radar_arch_meta": "Rolling 30-day history",
      "radar_loading_arch": "Loading archive from data/radar_archive.json...",
      "radar_notif_title": "Notification Delivery Status",
      "radar_notif_meta": "Zero secrets in public repository",
      "radar_notif_body": "Status: Daily report generation is automated via verify-and-cleanup.yml and writes a notification-ready summary to data/radar_latest.md. External delivery (Telegram, Discord, or Email) is not yet connected — see ",
      "radar_notif_suffix": " for free, secret-safe setup steps.",
      "radar_latest_label": "Latest Report:",
      "radar_generated_label": "Generated",
      "radar_md_link": "Markdown Summary ↗",
      "radar_empty_sec": "No dated items currently matched this category.",
      "radar_empty_arch": "Archive populates automatically after each daily run.",
      "radar_err": "Could not load radar report JSON. Run scripts/generate_daily_radar.py.",
      "radar_arch_counts": "{active} active · {new} new · {ahead} plan-ahead",
      "radar_sec_1": "1. Copenhagen Highlights",
      "radar_sec_2": "2. Concerts & Alternative Music",
      "radar_sec_3": "3. Exhibitions & Visual Art",
      "radar_sec_4": "4. Cinema & Video Art",
      "radar_sec_5": "5. Kung Fu, Wing Chun & Mind",
      "radar_sec_6": "6. Workshops & Learning",
      "radar_sec_7": "7. Social Gatherings",
      "radar_sec_8": "8. Dating-Friendly Picks",
      "radar_sec_9": "9. Free or Affordable",
      "radar_sec_10": "10. Worth Planning Ahead"
    },

    tr: {
      "skip_content": "Ana içeriğe atla",
      "lang_label": "Dil seçimi",
      "nav_aria": "Ana menü",
      "nav_overview": "Genel Bakış",
      "nav_radar": "Günlük Radar",
      "nav_copenhagen": "Kopenhag",
      "nav_kungfu": "Kung Fu",
      "nav_culture": "Kültür",
      "nav_dating": "Tanışma & Sosyal",
      "nav_ai": "Yapay Zekâ Arama",

      "home_title": "Sefkan Arıkan — Otonom Keşif ve Bilgi Ekosistemi",
      "home_eyebrow": "Kopenhag · Otonom GitHub Ekosistemi · Açık Tema",
      "home_h1": "Zihin, Kültür ve Dövüş Sanatlarının Yolu",
      "home_lead": "Kopenhag keşiflerini, geleneksel Kung Fu araştırmalarını, konserleri, sinemayı, video sanatını ve sosyal etkinlikleri bir araya getiren kendi kendini güncelleyen tek depo — doğrulanmış açık kaynaklar ve GitHub Actions ile desteklenir. Her kayıtta kaynak bağlantısı ve son doğrulama tarihi bulunur.",
      "metrics_aria": "Canlı veri seti istatistikleri",
      "stat_active": "Aktif Kayıt",
      "stat_kungfu": "Kung Fu & Zihin Kaydı",
      "stat_archived": "Arşivlenen Geçmiş",
      "stat_updated": "Son Güncelleme",
      "search_placeholder": "Etkinlik, Kung Fu, Kopenhag mekânı veya konser ara...",
      "search_aria": "Ekosistemde ara",
      "filter_aria": "Kategoriye göre filtrele",
      "cat_all": "Tümü",
      "cat_all_long": "Tüm Kategoriler",
      "cat_copenhagen": "Kopenhag",
      "cat_culture": "Kültür",
      "cat_dating": "Tanışma & Sosyal",
      "cat_dating_short": "Sosyal",
      "cat_kungfu": "Kung Fu",

      "explore_title": "Modülleri Keşfet",
      "explore_meta": "7 Özel Bölüm",
      "badge_directory": "Rehber",
      "badge_library": "Kütüphane",
      "badge_culture": "Kültür",
      "badge_social": "Sosyal",
      "badge_search": "Arama",
      "badge_daily": "Günlük Rapor",
      "badge_automation": "Otomasyon",
      "mod_cph_title": "Kopenhag Keşfi",
      "mod_cph_desc": "Kopenhag genelindeki doğrulanmış şehir portalları, etkinlik takvimleri, kültür mekânları ve günlük aktiviteler.",
      "mod_cph_foot": "Canlı veri seti",
      "mod_kf_title": "Kung Fu & Farkındalık",
      "mod_kf_desc": "Wing Chun, Şaolin tarihi, MBSR farkındalık, psikolojik dayanıklılık ve Taocu felsefeyi kapsayan aranabilir araştırma kütüphanesi.",
      "mod_kf_foot": "Kaynaklı içerik",
      "mod_culture_title": "Konserler, Sinema & Video Sanatı",
      "mod_culture_desc": "Canlı müzik mekânları, Cinemateket film gösterimleri, çağdaş sanat müzeleri ve video sanatı sergileri.",
      "mod_culture_foot": "Otomatik güncellenir",
      "mod_dating_title": "Tanışma & Sosyal Keşif",
      "mod_dating_desc": "Rahat, saygılı sosyal buluşmalar, topluluk etkinlikleri ve ilk buluşmaya uygun kültürel mekânlar.",
      "mod_dating_foot": "Herkese açık gruplar",
      "mod_ai_title": "Veri Seti Yapay Zekâ Arayüzü",
      "mod_ai_desc": "Canlı JSON verileri üzerinde şeffaf istemci tarafı arama aracı ve sunucu tarafı Ollama/API kurulum rehberi.",
      "mod_ai_foot": "Açık anahtar yok",
      "mod_radar_title": "SEFKAN GÜNLÜK RADAR",
      "mod_radar_desc": "Kopenhag aktiviteleri, konserler, sergiler, Kung Fu ve sosyal buluşmalardan oluşan günlük doğrulanmış özet ve arşiv.",
      "mod_radar_foot": "Her gün otomatik",
      "mod_arch_title": "Mimari & İş Akışları",
      "mod_arch_desc": "6 GitHub Actions iş akışı, doğrulama kuralları, gizlilik sınırları ve dağıtım dokümantasyonu.",
      "mod_arch_foot": "Açık belgeler",
      "open_link": "Aç →",
      "read_link": "Oku →",

      "recs_title": "Haftalık Öneriler",
      "recs_meta_default": "Her pazar GitHub Actions ile güncellenir",
      "recs_loading": "Haftalık öneriler data/recommendations.json dosyasından yükleniyor...",
      "events_title": "Aktif Etkinlikler ve Doğrulanmış Kaynaklar",
      "events_meta": "Süresi geçen etkinlikler otomatik filtrelenir ve arşivlenir",
      "events_loading": "Canlı veri seti data/events.json dosyasından yükleniyor...",
      "kf_preview_title": "Kung Fu & Zihin Kütüphanesi Önizlemesi",
      "kf_view_all": "Tüm kütüphaneyi gör →",
      "kf_loading": "Bilgi kütüphanesi data/kungfu.json dosyasından yükleniyor...",
      "quick_title": "Hızlı Veri Seti Araması",
      "quick_meta": "Doğrulanmış açık kayıtlar üzerinde tarayıcı içi arama",
      "quick_desc_prefix": "Aşağıdan canlı JSON veri setlerinde arama yapabilirsiniz. Özel sunucu veya yerel Ollama destekli tam sohbet tabanlı yapay zekâ için ",
      "quick_desc_link": "Yapay Zekâ Arama ve Yapılandırma",
      "quick_desc_suffix": " sayfasını ziyaret edin.",
      "quick_placeholder": "Örnek: Copenhagen, Wing Chun, Louisiana, VEGA, Meetup, MBSR...",
      "quick_btn": "Veri Setinde Ara",

      "card_verified": "Doğrulandı:",
      "card_evergreen": "Sürekli Açık",
      "card_source": "Kaynak ↗",
      "card_knowledge": "Bilgi Kütüphanesi",
      "card_reference": "Referans ↗",
      "card_official": "Resmî site ↗",
      "card_verified_venue": "Doğrulanmış mekân",
      "empty_events": "Aramanızla eşleşen kayıt bulunamadı. Farklı bir anahtar kelime deneyin veya \"Tümü\" seçeneğini seçin.",
      "empty_kungfu": "Aramanızla eşleşen Kung Fu kaynağı bulunamadı.",
      "empty_recs": "Henüz haftalık öneri oluşturulmadı.",
      "empty_ai": "\"{q}\" için açık veri setinde doğrudan eşleşme bulunamadı. Şunları deneyin: Copenhagen, Wing Chun, Louisiana, VEGA, Meetup veya MBSR.",
      "recs_updated": "Son güncelleme:",
      "kind_event": "Etkinlik/Rehber",
      "kind_knowledge": "Bilgi",
      "back_overview": "← Genel Bakışa Dön",
      "footer_note": "Yalnızca açık veriler · Ön yüzde API anahtarı yok ·",

      "cph_title": "Kopenhag Etkinlik Rehberi — Sefkan Arıkan",
      "cph_eyebrow": "Kopenhag · Yerel Rehber",
      "cph_h1": "Kopenhag Etkinlik Rehberi",
      "cph_lead": "Yıl boyunca Kopenhag'ı keşfetmek için resmî etkinlik takvimleri, şehir yürüyüşleri, kültür noktaları ve doğrulanmış açık kaynaklar. Kırık bağlantılar ve süresi geçen tarihler her gün otomatik kontrol edilir.",
      "cph_placeholder": "Kopenhag aktiviteleri, parklar, yürüyüş turları, etkinlikler ara...",
      "cph_sec_title": "Doğrulanmış Kopenhag Kayıtları",
      "cph_sec_meta": "Kaynak destekli ve tarih damgalı",
      "cph_loading": "Kopenhag rehberi yükleniyor...",

      "culture_title": "Konserler, Sinema & Video Sanatı — Sefkan Arıkan",
      "culture_eyebrow": "Kopenhag · Müzik, Film ve Görsel Sanat",
      "culture_h1": "Konserler, Sinema & Video Sanatı",
      "culture_lead": "Kopenhag ve çevresindeki doğrulanmış kültür kurumları — canlı konserler, bağımsız sinema, çağdaş sergiler ve hareketli görüntü çalışmaları.",
      "culture_placeholder": "VEGA, Louisiana, Cinemateket, konser, film, video sanatı ara...",
      "culture_sec_title": "Aktif Kültür Kaynakları ve Etkinlikler",
      "culture_sec_meta": "Filtrelenen kategori: culture",
      "culture_loading": "Kültür etkinlikleri ve rehberler yükleniyor...",

      "kf_title": "Kung Fu & Farkındalık Kütüphanesi — Sefkan Arıkan",
      "kf_eyebrow": "武 · 禪 · 心 — Bilgi Kütüphanesi",
      "kf_h1": "Kung Fu, Farkındalık & Felsefe",
      "kf_lead": "Geleneksel Çin dövüş sanatları tarihi, Wing Chun mekaniği, MBSR farkındalık, psikolojik dayanıklılık ve Taocu felsefe üzerine kaynaklı araştırma notları. Efsaneler belgelenmiş tarihsel kaynaklardan ayrılır.",
      "kf_placeholder": "Wing Chun, Şaolin, MBSR, dayanıklılık, Taoizm ara...",
      "kf_sec_title": "Doğrulanmış Bilgi Kayıtları",
      "kf_sec_meta": "data/kungfu.json dosyasından yüklendi",
      "kf_daily_title": "Günlük Uygulama Rehberi",
      "kf_daily_meta": "Kanıt odaklı, tıbbi olmayan rutin",
      "kf_mbsr_title": "5 Dakikalık Farkındalık Uygulaması",
      "kf_mbsr_body": "1. Rahat ve dik bir oturuş pozisyonu alın.<br />2. Dikkatinizi doğal nefesinize sabitleyin.<br />3. Geçen düşünceleri yargılamadan ve onlarla savaşmadan fark edin.<br />4. Odağınızı nazikçe nefesinize geri getirin.<br />5. Sakin bir öz değerlendirme anıyla bitirin.",
      "kf_mbsr_src": "Kaynak: UMass MBSR çerçevesi",
      "kf_wc_title": "Temel Wing Chun İlkeleri",
      "kf_wc_body": "Kaba kuvvet yerine yapıya, merkez hattı farkındalığına, gevşek dengeye, hareket ekonomisine, zamanlamaya ve saygılı sürekli çalışmaya öncelik verin. Dövüş sanatları eğitimini kısa vadeli gösteri değil, uzun vadeli karakter gelişimi olarak görün.",
      "kf_wc_src": "Günlük iş akışıyla güncellenir",
      "kf_dif_link": "DIF Rehberi ↗",

      "ai_title": "Yapay Zekâ Veri Seti Arama & Yapılandırma — Sefkan Arıkan",
      "ai_eyebrow": "Şeffaf Arama · Sunucu Tarafı Yapay Zekâya Hazır",
      "ai_h1": "Veri Seti Araması & Yapay Zekâ Mimarisi",
      "ai_lead": "Bu sayfa, deponun canlı açık JSON veri setleri üzerinde dürüst bir tarayıcı içi anahtar kelime araması sunar. Gizlenmiş statik bir sohbet botu değildir. Tam sohbet tabanlı yapay zekâ, API anahtarlarının ve kişisel anıların bu açık depoya asla girmemesi için özel bir sunucu veya yerel Ollama uç noktası gerektirir.",
      "ai_sec_title": "Canlı Açık Veri Setlerinde Ara",
      "ai_sec_meta": "events.json ve kungfu.json dosyalarını sorgular",
      "ai_placeholder": "Anahtar kelime yazın: Wing Chun, Copenhagen, VEGA, Louisiana, Meetup, MBSR...",
      "ai_btn": "Ara",
      "ai_prompt_hint": "Aktif etkinlikleri, mekânları ve Kung Fu araştırma kayıtlarını aramak için yukarıya bir kelime yazın.",
      "ai_act_title": "Gerçek Sohbet Tabanlı Yapay Zekâyı Etkinleştirme",
      "ai_act_meta": "Hassas veri içermeyen kurulum rehberi",
      "ai_opt_a_title": "Seçenek A — Yerel Ollama (Ücretsiz ve Özel)",
      "ai_opt_a_desc": "Kendi bilgisayarınızda Llama 3 veya Mistral gibi bir modelle ollama serve çalıştırın. Sohbet geçmişinizi ve kişisel hafızanızı GitHub dışında yalnızca kendi diskinizde tutun. RAG sorguları için yerel bir proxy'yi (ör. FastAPI) data/events.json ve data/kungfu.json dosyalarına yönlendirin.",
      "ai_opt_a_foot": "Sıfır maliyet · %100 gizli",
      "ai_opt_b_title": "Seçenek B — Sunucusuz (Serverless) Arka Uç",
      "ai_opt_b_desc": "LLM API anahtarınızı şifreli sunucu gizli değişkenlerinde tutan küçük bir sunucusuz uç nokta (Cloudflare Workers, Vercel veya Cloud Run) dağıtın. CORS izinlerini GitHub Pages alan adınızla sınırlandırın; anahtarları veya kişisel sağlık verilerini asla açık commit'lere eklemeyin.",
      "ai_opt_b_foot": "Kullanıcıya ait API anahtarı gerektirir",
      "ai_read_arch": "Mimariyi oku →",

      "dating_title": "Tanışma Zekâsı & Sosyal Keşif — Sefkan Arıkan",
      "dating_eyebrow": "Kopenhag · Saygılı Bağlantı ve Sosyal Keşif",
      "dating_h1": "Tanışma Zekâsı & Sosyal Keşif",
      "dating_lead": "Karşılıklı ilgi, rıza, dürüstlük ve saygı temelinde hazırlanmış gerçekçi tanışma önerileri, sohbet başlatıcılar, ilk buluşma fikirleri, sosyal öz güven egzersizleri ve doğrulanmış Kopenhag mekânları.",
      "dating_placeholder": "Bastard Café, Absalon, Meetup, kutu oyunları, atölyeler ara...",
      "dating_venues_title": "Aktif Tanışma ve Sosyal Mekânlar",
      "dating_venues_meta": "Filtrelenen kategori: dating",
      "dating_loading": "Sosyal keşif kayıtları yükleniyor...",
      "dating_principles_title": "Temel Tanışma İlkeleri",
      "dating_principles_meta": "Rıza, açıklık ve sakin öz güven",
      "dating_ideas_title": "Kopenhag'da İlk Buluşma Fikirleri",
      "dating_ideas_meta": "Ortak odak noktası sunan mekânlar",
      "dating_comm_title": "Sohbet Başlatıcılar ve Profil Rehberi",
      "dating_comm_meta": "Pratik iletişim",
      "dating_starters_h3": "Doğal Sohbet Başlatıcılar",
      "dating_profile_h3": "Profil Sunumu Rehberi",
      "dating_ex_title": "Sosyal Öz Güven Egzersizleri",
      "dating_ex_meta": "Gerçekçi ve manipülatif olmayan alışkanlıklar",
      "dating_err": "dating_intelligence.json yüklenemedi.",

      "radar_title": "SEFKAN GÜNLÜK RADAR — Kopenhag Aktiviteleri ve Raporlar",
      "radar_eyebrow": "Otomatik Günlük Rapor · Avrupa/Kopenhag",
      "radar_h1": "SEFKAN GÜNLÜK RADAR",
      "radar_lead": "Doğrulanmış Kopenhag aktiviteleri, sergiler, konserler, alternatif müzik, sinema, Kung Fu kaynakları, atölyeler ve tanışmaya uygun sosyal buluşmaların günlük özeti. Her öneri resmî kaynak bağlantısını içerir.",
      "radar_stat_total": "Aktif Doğrulanmış",
      "radar_stat_new": "Yeni Keşifler",
      "radar_stat_soon": "Bugün / Önümüzdeki 7 Gün",
      "radar_stat_ahead": "İleriye Dönük Planla",
      "radar_loading_meta": "En güncel günlük radar raporu yükleniyor...",
      "radar_sec_title": "Son Rapor Bölümleri",
      "radar_sec_meta": "Kaynak destekli · Bildirime hazır",
      "radar_loading_sec": "Bölümler data/radar_latest.json dosyasından yükleniyor...",
      "radar_arch_title": "Günlük Rapor Arşivi",
      "radar_arch_meta": "Son 30 günlük geçmiş",
      "radar_loading_arch": "Arşiv data/radar_archive.json dosyasından yükleniyor...",
      "radar_notif_title": "Bildirim Teslim Durumu",
      "radar_notif_meta": "Açık depoda gizli anahtar yok",
      "radar_notif_body": "Durum: Günlük rapor üretimi verify-and-cleanup.yml ile otomatikleştirilmiştir ve bildirime hazır özeti data/radar_latest.md dosyasına yazar. Haricî teslimat (Telegram, Discord veya E-posta) henüz bağlı değildir — ücretsiz ve güvenli kurulum için ",
      "radar_notif_suffix": " belgesine bakın.",
      "radar_latest_label": "Son Rapor:",
      "radar_generated_label": "Oluşturulma",
      "radar_md_link": "Markdown Özeti ↗",
      "radar_empty_sec": "Bu kategoriyle eşleşen tarihli bir etkinlik şu anda bulunmuyor.",
      "radar_empty_arch": "Arşiv her günlük çalışmadan sonra otomatik olarak dolar.",
      "radar_err": "Radar raporu JSON dosyası yüklenemedi. scripts/generate_daily_radar.py dosyasını çalıştırın.",
      "radar_arch_counts": "{active} aktif · {new} yeni · {ahead} ileri plan",
      "radar_sec_1": "1. Kopenhag Öne Çıkanlar",
      "radar_sec_2": "2. Konserler ve Alternatif Müzik",
      "radar_sec_3": "3. Sergiler ve Görsel Sanatlar",
      "radar_sec_4": "4. Sinema ve Video Sanatı",
      "radar_sec_5": "5. Kung Fu, Wing Chun ve Zihin",
      "radar_sec_6": "6. Atölyeler ve Öğrenme",
      "radar_sec_7": "7. Sosyal Buluşmalar",
      "radar_sec_8": "8. Tanışmaya Uygun Seçimler",
      "radar_sec_9": "9. Ücretsiz veya Uygun Fiyatlı",
      "radar_sec_10": "10. İleriye Dönük Planlanacaklar"
    },

    da: {
      "skip_content": "Spring til hovedindhold",
      "lang_label": "Sprogvalg",
      "nav_aria": "Primær navigation",
      "nav_overview": "Oversigt",
      "nav_radar": "Daglig Radar",
      "nav_copenhagen": "København",
      "nav_kungfu": "Kung Fu",
      "nav_culture": "Kultur",
      "nav_dating": "Dating & Social",
      "nav_ai": "AI-søgning",
      "search_placeholder": "Søg på tværs af events, Kung Fu, steder i København, koncerter...",
      "card_verified": "Verificeret:",
      "card_evergreen": "Altid aktiv",
      "card_source": "Kilde ↗",
      "card_knowledge": "Vidensbibliotek",
      "card_reference": "Reference ↗",
      "card_official": "Officiel side ↗",
      "card_verified_venue": "Verificeret sted",
      "empty_events": "Ingen poster matchede søgningen. Prøv et andet nøgleord eller vælg \"Alle\".",
      "empty_kungfu": "Ingen Kung Fu-ressourcer matchede søgningen.",
      "empty_recs": "Ingen ugentlige anbefalinger genereret endnu.",
      "empty_ai": "Ingen direkte match i det offentlige datasæt for \"{q}\". Prøv fx: Copenhagen, Wing Chun, Louisiana, VEGA, Meetup eller MBSR.",
      "recs_updated": "Sidst opdateret:",
      "back_overview": "← Tilbage til oversigt",
      "cat_all": "Alle",
      "cat_all_long": "Alle kategorier",
      "cat_copenhagen": "København",
      "cat_culture": "Kultur",
      "cat_dating": "Dating & Social",
      "cat_dating_short": "Social",
      "cat_kungfu": "Kung Fu",
      "stat_active": "Aktive poster",
      "stat_kungfu": "Kung Fu & Sind",
      "stat_archived": "Arkiverede udløbne",
      "stat_updated": "Sidste opdatering",
      "open_link": "Åbn →",
      "read_link": "Læs →",
      "quick_btn": "Søg i datasæt",
      "ai_btn": "Søg"
    }
  };

  function detectLang() {
    try {
      const urlParam = new URLSearchParams(window.location.search).get("lang");
      if (urlParam && SUPPORTED.includes(urlParam.toLowerCase())) {
        const l = urlParam.toLowerCase();
        localStorage.setItem(STORAGE_KEY, l);
        return l;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch (_) {}
    return "en";
  }

  let currentLang = detectLang();

  function t(key, vars = {}) {
    const val = (DICT[currentLang] && DICT[currentLang][key]) || DICT.en[key] || key;
    return String(val).replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ""));
  }

  function applyTranslations() {
    document.documentElement.lang = currentLang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (el.getAttribute("data-i18n-html") === "true") el.innerHTML = val;
      else el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });

    const titleKey = document.body ? document.body.getAttribute("data-page-title-key") : null;
    if (titleKey) document.title = t(titleKey);

    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === currentLang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang)) return;
    currentLang = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) {}
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", lang);
      window.history.replaceState({}, "", url.toString());
    } catch (_) {}
    applyTranslations();
    window.dispatchEvent(new CustomEvent("i18n:change", { detail: { lang } }));
  }

  function bindSwitchers() {
    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => setLang(btn.getAttribute("data-lang")));
    });
  }

  function lower(str) {
    const locale = currentLang === "tr" ? "tr-TR" : (currentLang === "da" ? "da-DK" : "en-US");
    return String(str || "").toLocaleLowerCase(locale);
  }

  window.I18N = { t, getLang: () => currentLang, setLang, applyTranslations, lower };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      bindSwitchers();
      applyTranslations();
    });
  } else {
    bindSwitchers();
    applyTranslations();
  }
})();
