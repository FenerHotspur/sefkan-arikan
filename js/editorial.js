// SEFKAN ARIKAN — White Martial Arts Editorial Engine (EN / TR / DA)
(() => {
  const LANG_KEY = "sefkan_lang"; // shared with js/i18n.js on the subpages
  const JOURNAL_KEY = "sefkan_training_journal_v1";
  const NOTES_KEY = "sefkan_private_notebook_v1";
  const SUPPORTED = ["en", "tr", "da"];

  const I18N = {
    en: {
      page_title: "Sefkan Arıkan — White Martial Arts Editorial & Discovery",
      skip: "Skip to content",
      brand_sub: "Copenhagen · Editorial Archive",
      top_day: "My day", pg_day_t: "My day in the Nordics", pg_day_d: "Weather, verified events, good news and official city guides for Copenhagen, Aarhus, Malmö, Stockholm, Oslo and Helsinki.", top_pages: "Pages", top_kungfu: "Kung-Fu", top_city: "City", top_social: "Social", top_notes: "Notes", top_code: "Code", top_mind: "Mind", top_well: "Balance", top_tools: "Tools", top_search: "Search",
      nav_kungfu: "Kung-Fu",
      nav_cph: "Copenhagen",
      nav_social: "Social",
      nav_notebook: "Notebook",
      nav_obs: "Observatory",
      nav_mind: "Human Mind", nav_wellbeing: "Well-being", nav_toolbox: "Toolbox", pg_tb_t: "Mental Toolbox", pg_tb_d: "Private journals, thought tools, mentors, motivation and a guided qigong routine. In Danish.", pg_wb_t: "Well-being", pg_wb_d: "Evidence-based well-being guides with clear safety boundaries and a private weekly reflection.", pg_mind_t: "Human Mind", pg_mind_d: "The Human Mind Project — great minds, guided exercises and a private daily training space.",
      nav_search: "Search",
      hero_issue: "Vol. 01 · White Martial Arts Editorial",
      lv_num: "Live", lv_h2: "The World <em>Today</em>", lv_copy: "Selected good news from named sources, collected automatically every few hours. Headlines are shown in the language of the source.",
      mk_gj: "YouTube · street videos from Copenhagen", mk_ba: "YouTube · Nordic humour and everyday oddities", mk_tv: "Webshop for dogs and cats · opening soon",
      hel_t: "Talk with Helium", hel_d: "Calm mental training by voice with Gemini, ChatGPT or Claude, plus guided exercises. In Danish. An AI, not a psychologist.", hel_cta: "Open Helium",
      hero_h1: "Discipline, Culture &amp; <em>Quiet</em> Discovery.",
      hero_lead: "A calm, light-filled personal platform uniting Wing Tsun scholarship, Copenhagen cultural life, respectful social discovery, private reflections, and open-source craft — updated autonomously from verified public sources.",
      cta_kf: "Explore Wing Tsun →",
      cta_search: "Unified Search",
      hero_cap: "Studio Study · Daylight & Wooden Dummy",
      r_active: "Active Events",
      r_kf: "Kung-Fu Entries",
      r_repos: "Public Repos",
      r_week: "Sessions This Week",
      r_updated: "Last Verified",

      s1_num: "01 / Personal Identity",
      s1_h2: "Sefkan <em>Arıkan</em>",
      s1_copy: "Independent creator, software architect, and martial arts student based in Copenhagen — building thoughtful software, games, and autonomous public knowledge archives.",
      id_bio_t: "Vision & Practice",
      id_bio_p: "Guided by restraint, source criticism, and steady daily practice. Every project on this platform prioritizes clarity over noise, verified facts over hype, and privacy by default.",
      id_focus_t: "Current Interests",
      id_f1: "Wing Tsun structure, forms, and historically grounded martial arts study.",
      id_f2: "Copenhagen concerts, independent cinema, exhibitions, and contemporary video art.",
      id_f3: "Autonomous GitHub Actions pipelines, static editorial web apps, and game development.",
      id_f4: "MBSR mindfulness, psychological resilience, and calm daily reflection.",

      s2_num: "02 / Kung-Fu & Wing Tsun",
      s2_h2: "The Learning <em>Library</em>",
      s2_copy: "Structured Wing Tsun curriculum, documented history, masters, and philosophy. Legends are clearly distinguished from peer-reviewed historical scholarship.",
      kf_cap: "Editorial Plate · Study, Notebook & Cinnabar Seal",
      kf_prose_h: "Structure before force. Clarity before speed.",
      kf_prose_p1: "Wing Tsun (Wing Chun) is approached here as a living discipline of geometry, centerline awareness, relaxed balance, and calm attention — never as theatrical mythology.",
      kf_prose_p2: "Every historical reference labels its evidence level: from Meir Shahar's peer-reviewed Shaolin monograph and documented 19th-century Red Boat opera records to Ip Man's Hong Kong era.",
      tab_all: "All",
      tab_forms: "Forms",
      tab_wc: "Principles",
      tab_history: "History",
      tab_masters: "Masters",
      tab_mind: "Mindfulness",
      j_title: "Training Journal & Weekly Progress",
      nav_pages: "Pages",
      pg_num: "00 / Platform",
      pg_h2: "Explore the <em>Pages</em>",
      pg_copy: "Nine dedicated pages. Eight are available in English, Turkish and Danish; the Mental Toolbox is in Danish.",
      pg_radar_t: "Daily Radar",
      pg_radar_d: "Today's verified events, knowledge and sources at a glance.",
      pg_cph_t: "Copenhagen",
      pg_cph_d: "Concerts, cinema, exhibitions and city life directory.",
      pg_kf_t: "Kung Fu",
      pg_kf_d: "Wing Tsun forms, history and the knowledge library.",
      pg_culture_t: "Culture",
      pg_culture_d: "Art, film and cultural events in Copenhagen.",
      pg_dating_t: "Dating & Social",
      pg_dating_d: "Respectful social discovery, first-date ideas and confidence habits.",
      pg_ai_t: "AI Search",
      pg_ai_d: "Search across every dataset on the platform.",
      j_hint: "Stored privately in your browser only (localStorage). Nothing is uploaded to GitHub.",
      j_focus_ph: "Session focus (e.g. Siu Nim Tau alignment, footwork, MBSR)",
      j_min_ph: "Minutes",
      j_add: "Log Session",
      j_empty: "No training sessions logged yet. Record your first session above.",
      j_del: "Remove",

      s3_num: "03 / Copenhagen Discovery",
      s3_h2: "Cultural Life &amp; <em>Radar</em>",
      s3_copy: "Verified concerts, contemporary art museums, cinema, workshops, and community gatherings across Copenhagen and Greater Copenhagen — with direct official links.",
      cph_cap: "Copenhagen · Contemporary Gallery Courtyard",
      cph_h: "Quality over noise. Every link verified.",
      cph_p: "Expired dated events are filtered out and archived daily by GitHub Actions. Each entry carries its official venue source and last-verified date.",
      cph_all: "All",
      cph_cph: "Copenhagen",
      cph_cult: "Culture",
      cph_dat: "Social",

      s4_num: "04 / Social & Dating Discovery",
      s4_h2: "Respectful <em>Connection</em>",
      s4_copy: "Public cultural activities, conversation starters, first-date ideas, and ethical principles built around consent, honesty, and shared attention. Zero private profiles collected.",
      soc_p_t: "Core Principles",
      soc_i_t: "Copenhagen First-Date Ideas",
      soc_c_t: "Conversation Starters",

      s5_num: "05 / Private Notebook & Reflections",
      s5_h2: "Personal <em>Archive</em>",
      s5_copy: "A quiet browser-only space for reflections, goals, weekly reviews, and study notes. Private by default — never committed to any public repository.",
      n_title: "New Reflection or Note",
      n_hint: "Saved strictly on this device. Export JSON anytime for personal backup.",
      n_title_ph: "Note title (e.g. Weekly Review · W51)",
      n_tag_sel: "Reflection",
      n_tag_goal: "Goal",
      n_tag_study: "Kung-Fu Study",
      n_tag_rev: "Weekly Review",
      n_body_ph: "Write clearly without rushing...",
      n_save: "Save Note",
      n_export: "Export JSON",
      n_empty: "Your private notebook is empty. Entries stay exclusively on this device.",

      s6_num: "06 / Project Observatory",
      s6_h2: "GitHub <em>Ecosystem</em>",
      s6_copy: "Live snapshot of active public repositories under FenerHotspur — deployment status, last push date, primary stack, and direct links.",
      obs_live: "Live Site ↗",
      obs_repo: "Repository ↗",

      s7_num: "07 / Unified Smart Search",
      s7_h2: "Search <em>Everything</em>",
      s7_copy: "Zero-cost client-side search across Kung-Fu knowledge, Copenhagen events, dating ideas, GitHub projects, and your private notebook. No paid AI APIs or exposed keys.",
      sr_ph: "Search Wing Tsun, Ip Man, Louisiana, VEGA, Bastard Café, Aether9...",
      sr_btn: "Search",
      sr_hint: "Type any keyword above — Turkish-aware (ı / İ) matching enabled.",
      sr_empty: "No matching records found for \"{q}\".",

      source_link: "Source ↗",
      official_link: "Official ↗",
      verified: "Verified",
      evergreen: "Evergreen",
      footer_note: "White Martial Arts Editorial · Public data only · Zero API keys in frontend"
    },
    tr: {
      page_title: "Sefkan Arıkan — Beyaz Dövüş Sanatları Editoryal & Keşif",
      skip: "İçeriğe atla",
      brand_sub: "Kopenhag · Editoryal Arşiv",
      top_day: "Günüm", pg_day_t: "Kuzey'de günüm", pg_day_d: "Kopenhag, Aarhus, Malmö, Stockholm, Oslo ve Helsinki için hava, doğrulanmış etkinlikler, iyi haberler ve resmi şehir rehberleri.", top_pages: "Sayfalar", top_kungfu: "Kung-Fu", top_city: "Şehir", top_social: "Sosyal", top_notes: "Notlar", top_code: "Kod", top_mind: "Zihin", top_well: "Denge", top_tools: "Araçlar", top_search: "Ara",
      nav_kungfu: "Kung-Fu",
      nav_cph: "Kopenhag",
      nav_social: "Sosyal",
      nav_notebook: "Not Defteri",
      nav_obs: "Gözlemevi",
      nav_mind: "İnsan Zihni", nav_wellbeing: "İyi Oluş", nav_toolbox: "Araç Kutusu", pg_tb_t: "Zihinsel Araç Kutusu", pg_tb_d: "Gizli günlükler, düşünce araçları, mentorlar, motivasyon ve rehberli qigong. Danca.", pg_wb_t: "İyi Oluş", pg_wb_d: "Net güvenlik sınırlarıyla kanıta dayalı iyi oluş rehberleri ve gizli haftalık değerlendirme.", pg_mind_t: "İnsan Zihni", pg_mind_d: "İnsan Zihni Projesi — büyük düşünürler, rehberli egzersizler ve gizli günlük antrenman alanı.",
      nav_search: "Arama",
      hero_issue: "Sayı 01 · Beyaz Dövüş Sanatları Editoryal",
      lv_num: "Canlı", lv_h2: "Dünyada <em>Bugün</em>", lv_copy: "Adı belli kaynaklardan seçilmiş iyi haberler, birkaç saatte bir otomatik toplanır. Başlıklar kaynağın dilinde gösterilir.",
      mk_gj: "YouTube · Kopenhag sokak videoları", mk_ba: "YouTube · İskandinav mizahı ve tuhaf gündelik hayat", mk_tv: "Kedi ve köpek ürünleri mağazası · yakında açılıyor",
      hel_t: "Helium ile konuş", hel_d: "Gemini, ChatGPT veya Claude ile sesli, sakin mental antrenman ve rehberli egzersizler. Danca. Yapay zekâdır, psikolog değildir.", hel_cta: "Helium'u aç",
      hero_h1: "Disiplin, Kültür ve <em>Sakin</em> Keşif.",
      hero_lead: "Wing Tsun çalışmalarını, Kopenhag kültür hayatını, saygılı sosyal keşfi, özel notları ve açık kaynak üretimini tek çatı altında birleştiren aydınlık, sade ve otonom bir kişisel platform.",
      cta_kf: "Wing Tsun Kütüphanesi →",
      cta_search: "Birleşik Arama",
      hero_cap: "Stüdyo Çalışması · Gün Işığı ve Ahşap Kukla",
      r_active: "Aktif Etkinlik",
      r_kf: "Kung-Fu Kaydı",
      r_repos: "Açık Depo",
      r_week: "Bu Hafta Antrenman",
      r_updated: "Son Doğrulama",

      s1_num: "01 / Kişisel Kimlik",
      s1_h2: "Sefkan <em>Arıkan</em>",
      s1_copy: "Kopenhag'da yaşayan bağımsız üretici, yazılım mimarı ve dövüş sanatları öğrencisi — özenli yazılımlar, oyunlar ve otonom açık bilgi arşivleri geliştiriyor.",
      id_bio_t: "Vizyon ve Pratik",
      id_bio_p: "Sadelik, kaynak eleştirisi ve düzenli günlük çalışma rehberliğinde; gürültü yerine netliği, abartı yerine doğrulanmış veriyi ve varsayılan olarak gizliliği önceliklendirir.",
      id_focus_t: "Güncel İlgi Alanları",
      id_f1: "Wing Tsun yapısı, formları ve tarihsel kaynaklara dayalı dövüş sanatları araştırması.",
      id_f2: "Kopenhag konserleri, bağımsız sinema, sergiler ve çağdaş video sanatı.",
      id_f3: "Otonom GitHub Actions iş akışları, statik editoryal web uygulamaları ve oyun geliştirme.",
      id_f4: "MBSR farkındalık, psikolojik dayanıklılık ve sakin günlük öz değerlendirme.",

      s2_num: "02 / Kung-Fu ve Wing Tsun",
      s2_h2: "Öğrenme <em>Kütüphanesi</em>",
      s2_copy: "Yapılandırılmış Wing Tsun müfredatı, belgelenmiş tarih, ustalar ve felsefe. Efsaneler, hakemli tarihsel araştırmalardan açıkça ayrılır.",
      kf_cap: "Editoryal Levha · Çalışma, Not Defteri ve Vermilyon Mühür",
      kf_prose_h: "Kuvvetten önce yapı. Hızdan önce berraklık.",
      kf_prose_p1: "Wing Tsun burada teatral bir mitoloji olarak değil; geometri, merkez hattı farkındalığı, gevşek denge ve sakin dikkat disiplini olarak ele alınır.",
      kf_prose_p2: "Her tarihsel kayıt kanıt düzeyini belirtir: Meir Shahar'ın hakemli Şaolin monografisinden 19. yüzyıl Kızıl Tekne operası kayıtlarına ve Ip Man'ın Hong Kong dönemine kadar.",
      tab_all: "Tümü",
      tab_forms: "Formlar",
      tab_wc: "İlkeler",
      tab_history: "Tarih",
      tab_masters: "Ustalar",
      tab_mind: "Farkındalık",
      j_title: "Antrenman Günlüğü ve Haftalık İlerleme",
      nav_pages: "Sayfalar",
      pg_num: "00 / Platform",
      pg_h2: "Sayfaları <em>Keşfet</em>",
      pg_copy: "Dokuz özel sayfa. Sekizi İngilizce, Türkçe ve Danca; Zihinsel Araç Kutusu yalnızca Danca.",
      pg_radar_t: "Günlük Radar",
      pg_radar_d: "Bugünün doğrulanmış etkinlikleri, bilgileri ve kaynakları tek bakışta.",
      pg_cph_t: "Kopenhag",
      pg_cph_d: "Konser, sinema, sergi ve şehir hayatı rehberi.",
      pg_kf_t: "Kung Fu",
      pg_kf_d: "Wing Tsun formları, tarihi ve bilgi kütüphanesi.",
      pg_culture_t: "Kültür",
      pg_culture_d: "Kopenhag'da sanat, film ve kültür etkinlikleri.",
      pg_dating_t: "Flört & Sosyal",
      pg_dating_d: "Saygılı sosyal keşif, ilk buluşma fikirleri ve özgüven alışkanlıkları.",
      pg_ai_t: "Yapay Zekâ Arama",
      pg_ai_d: "Platformdaki tüm veri setlerinde arama.",
      j_hint: "Yalnızca tarayıcınızda özel olarak saklanır (localStorage). GitHub'a hiçbir veri gönderilmez.",
      j_focus_ph: "Çalışma odağı (ör. Siu Nim Tau hizalanma, ayak çalışması, MBSR)",
      j_min_ph: "Dakika",
      j_add: "Kaydet",
      j_empty: "Henüz antrenman kaydı yok. İlk çalışmanızı yukarıdan ekleyin.",
      j_del: "Sil",

      s3_num: "03 / Kopenhag Keşfi",
      s3_h2: "Kültür Hayatı ve <em>Radar</em>",
      s3_copy: "Kopenhag ve çevresindeki doğrulanmış konserler, çağdaş sanat müzeleri, sinema, atölyeler ve topluluk etkinlikleri — doğrudan resmî bağlantılarıyla.",
      cph_cap: "Kopenhag · Çağdaş Sanat Galerisi Avlusu",
      cph_h: "Gürültü yerine kalite. Her bağlantı doğrulandı.",
      cph_p: "Süresi dolan etkinlikler GitHub Actions tarafından her gün filtrelenip arşivlenir. Her kayıtta resmî kaynak ve son doğrulama tarihi yer alır.",
      cph_all: "Tümü",
      cph_cph: "Kopenhag",
      cph_cult: "Kültür",
      cph_dat: "Sosyal",

      s4_num: "04 / Sosyal ve Tanışma Keşfi",
      s4_h2: "Saygılı <em>Bağlantı</em>",
      s4_copy: "Rıza, dürüstlük ve ortak dikkat etrafında kurulu halka açık kültürel etkinlikler, sohbet başlatıcılar, ilk buluşma fikirleri ve etik ilkeler. Özel profil toplanmaz.",
      soc_p_t: "Temel İlkeler",
      soc_i_t: "Kopenhag İlk Buluşma Fikirleri",
      soc_c_t: "Sohbet Başlatıcılar",

      s5_num: "05 / Özel Not Defteri ve Düşünceler",
      s5_h2: "Kişisel <em>Arşiv</em>",
      s5_copy: "Düşünceler, hedefler, haftalık değerlendirmeler ve çalışma notları için yalnızca tarayıcıda çalışan sessiz bir alan. Varsayılan olarak özeldir; açık depoya gönderilmez.",
      n_title: "Yeni Not veya Düşünce",
      n_hint: "Yalnızca bu cihazda saklanır. İstediğiniz zaman JSON olarak yedekleyebilirsiniz.",
      n_title_ph: "Not başlığı (ör. Haftalık Değerlendirme · H51)",
      n_tag_sel: "Düşünce",
      n_tag_goal: "Hedef",
      n_tag_study: "Kung-Fu Çalışması",
      n_tag_rev: "Haftalık Değerlendirme",
      n_body_ph: "Acele etmeden açıkça yazın...",
      n_save: "Notu Kaydet",
      n_export: "JSON Dışa Aktar",
      n_empty: "Özel not defteriniz boş. Kayıtlar yalnızca bu cihazda tutulur.",

      s6_num: "06 / Proje Gözlemevi",
      s6_h2: "GitHub <em>Ekosistemi</em>",
      s6_copy: "FenerHotspur altındaki aktif açık depoların güncel özeti — yayın durumu, son güncelleme tarihi, teknoloji ve doğrudan bağlantılar.",
      obs_live: "Canlı Site ↗",
      obs_repo: "Depo ↗",

      s7_num: "07 / Birleşik Akıllı Arama",
      s7_h2: "Her Şeyde <em>Ara</em>",
      s7_copy: "Kung-Fu bilgileri, Kopenhag etkinlikleri, buluşma fikirleri, GitHub projeleri ve özel not defteriniz üzerinde ücretsiz istemci tarafı arama. Ücretli API veya açık anahtar yok.",
      sr_ph: "Wing Tsun, Ip Man, Louisiana, VEGA, Bastard Café, Aether9 ara...",
      sr_btn: "Ara",
      sr_hint: "Yukarıya bir kelime yazın — Türkçe (ı / İ) duyarlı arama etkindir.",
      sr_empty: "\"{q}\" için eşleşen kayıt bulunamadı.",

      source_link: "Kaynak ↗",
      official_link: "Resmî ↗",
      verified: "Doğrulandı",
      evergreen: "Sürekli",
      footer_note: "Beyaz Dövüş Sanatları Editoryal · Yalnızca açık veriler · Ön yüzde API anahtarı yok"
    },
    da: {
      page_title: "Sefkan Arıkan — Hvid Kampsport Redaktionel & Opdagelse",
      skip: "Spring til indhold",
      brand_sub: "København · Redaktionelt Arkiv",
      top_day: "Min dag", pg_day_t: "Min dag i Norden", pg_day_d: "Vejr, verificerede begivenheder, gode nyheder og officielle byguider for København, Aarhus, Malmö, Stockholm, Oslo og Helsinki.", top_pages: "Sider", top_kungfu: "Kung-Fu", top_city: "Byen", top_social: "Socialt", top_notes: "Noter", top_code: "Kode", top_mind: "Sind", top_well: "Trivsel", top_tools: "Værktøj", top_search: "Søg",
      nav_kungfu: "Kung-Fu",
      nav_cph: "København",
      nav_social: "Socialt",
      nav_notebook: "Notesbog",
      nav_obs: "Observatorium",
      nav_mind: "Menneskets sind", nav_wellbeing: "Trivsel", nav_toolbox: "Værktøjskasse", pg_tb_t: "Mental Værktøjskasse", pg_tb_d: "Private dagbøger, tankeværktøjer, mentorer, motivation og guidet qigong.", pg_wb_t: "Trivsel", pg_wb_d: "Evidensbaserede trivselsguider med klare sikkerhedsgrænser og en privat ugentlig refleksion.", pg_mind_t: "Menneskets sind", pg_mind_d: "Menneskets Sind-projektet — store tænkere, guidede øvelser og et privat dagligt træningsrum.",
      nav_search: "Søg",
      hero_issue: "Nr. 01 · Hvid Kampsport Redaktionel",
      lv_num: "Live", lv_h2: "Verden <em>i dag</em>", lv_copy: "Udvalgte gode nyheder fra navngivne kilder, hentet automatisk med få timers mellemrum. Overskrifter vises på kildens sprog.",
      mk_gj: "YouTube · gadevideoer fra København", mk_ba: "YouTube · nordisk humor og skæv hverdag", mk_tv: "Webshop til hunde og katte · åbner snart",
      hel_t: "Tal med Helium", hel_d: "Rolig mental træning med stemme via Gemini, ChatGPT eller Claude og guidede øvelser. En AI, ikke en psykolog.", hel_cta: "Åbn Helium",
      hero_h1: "Disciplin, Kultur &amp; <em>Rolig</em> Opdagelse.",
      hero_lead: "En lys og rolig personlig platform, der forener Wing Tsun-studier, Københavns kulturliv, respektfulde sociale møder, private refleksioner og open-source håndværk.",
      cta_kf: "Udforsk Wing Tsun →",
      cta_search: "Samlet Søgning",
      hero_cap: "Studiestudie · Dagslys og Trædukke",
      r_active: "Aktive Events",
      r_kf: "Kung-Fu Poster",
      r_repos: "Offentlige Repos",
      r_week: "Pas Denne Uge",
      r_updated: "Sidst Verificeret",

      s1_num: "01 / Personlig Identitet",
      s1_h2: "Sefkan <em>Arıkan</em>",
      s1_copy: "Uafhængig skaber, softwarearkitekt og kampsportselev i København.",
      id_bio_t: "Vision og Praksis",
      id_bio_p: "Klarhed over støj, kildekritik over myter og privatliv som standard.",
      id_focus_t: "Nuværende Fokus",
      id_f1: "Wing Tsun struktur, former og historisk funderede kampsportsstudier.",
      id_f2: "Koncerter, filmkunst, udstillinger og samtidsgalleri i København.",
      id_f3: "Autonome GitHub Actions pipelines og spiludvikling.",
      id_f4: "MBSR mindfulness, robusthed og rolig refleksion.",

      s2_num: "02 / Kung-Fu & Wing Tsun",
      s2_h2: "Lærings<em>bibliotek</em>",
      s2_copy: "Wing Tsun-former, dokumenteret historie, mestre og filosofi. Myter adskilles fra fagfællebedømt forskning.",
      kf_cap: "Redaktionel Tavle · Studie, Notesbog og Cinnobersegl",
      kf_prose_h: "Struktur før kraft. Klarhed før fart.",
      kf_prose_p1: "Wing Tsun praktiseres som geometri, centerlinjebevidsthed, afslappet balance og rolig opmærksomhed.",
      kf_prose_p2: "Hver historisk reference angiver sit evidensniveau — fra Meir Shahar til Red Boat-operaen og Ip Mans tid i Hong Kong.",
      tab_all: "Alle",
      tab_forms: "Former",
      tab_wc: "Principper",
      tab_history: "Historie",
      tab_masters: "Mestre",
      tab_mind: "Mindfulness",
      j_title: "Træningsdagbog & Ugentlig Fremgang",
      nav_pages: "Sider",
      pg_num: "00 / Platform",
      pg_h2: "Udforsk <em>siderne</em>",
      pg_copy: "Ni dedikerede sider. Otte findes på engelsk, tyrkisk og dansk; Mental Værktøjskasse er på dansk.",
      pg_radar_t: "Daglig Radar",
      pg_radar_d: "Dagens verificerede begivenheder, viden og kilder på ét blik.",
      pg_cph_t: "København",
      pg_cph_d: "Koncerter, film, udstillinger og byliv samlet ét sted.",
      pg_kf_t: "Kung Fu",
      pg_kf_d: "Wing Tsun-former, historie og vidensbibliotek.",
      pg_culture_t: "Kultur",
      pg_culture_d: "Kunst, film og kulturbegivenheder i København.",
      pg_dating_t: "Dating & Social",
      pg_dating_d: "Respektfulde sociale opdagelser, idéer til første date og selvtillidsvaner.",
      pg_ai_t: "AI-søgning",
      pg_ai_d: "Søg på tværs af alle platformens datasæt.",
      j_hint: "Gemmes kun privat i din browser (localStorage). Intet uploades til GitHub.",
      j_focus_ph: "Fokus (fx Siu Nim Tau, fodarbejde, MBSR)",
      j_min_ph: "Minutter",
      j_add: "Log pas",
      j_empty: "Ingen træningspas logget endnu.",
      j_del: "Fjern",

      s3_num: "03 / København Opdagelse",
      s3_h2: "Kulturliv &amp; <em>Radar</em>",
      s3_copy: "Verificerede koncerter, museer, biografer, workshops og fælles aktiviteter i København.",
      cph_cap: "København · Moderne Gallerigård",
      cph_h: "Kvalitet frem for støj. Alle links verificeret.",
      cph_p: "Udløbne events filtreres og arkiveres automatisk dagligt via GitHub Actions.",
      cph_all: "Alle",
      cph_cph: "København",
      cph_cult: "Kultur",
      cph_dat: "Socialt",

      s4_num: "04 / Socialt & Dating",
      s4_h2: "Respektfuld <em>Kontakt</em>",
      s4_copy: "Offentlige kulturaktiviteter, samtalestartere og første-date-ideer baseret på samtykke, ærlighed og respekt.",
      soc_p_t: "Kerneprincipper",
      soc_i_t: "Første-date-ideer i København",
      soc_c_t: "Samtalestartere",

      s5_num: "05 / Privat Notesbog",
      s5_h2: "Personligt <em>Arkiv</em>",
      s5_copy: "Et privat browser-lokalt rum til refleksioner, mål og ugentlige gennemgange.",
      n_title: "Ny Note eller Refleksion",
      n_hint: "Gemmes kun på denne enhed. Kan eksporteres som JSON.",
      n_title_ph: "Titel (fx Ugeoversigt · U51)",
      n_tag_sel: "Refleksion",
      n_tag_goal: "Mål",
      n_tag_study: "Kung-Fu Studie",
      n_tag_rev: "Ugeoversigt",
      n_body_ph: "Skriv roligt og klart...",
      n_save: "Gem note",
      n_export: "Eksportér JSON",
      n_empty: "Din private notesbog er tom.",

      s6_num: "06 / Projektobservatorium",
      s6_h2: "GitHub <em>Økosystem</em>",
      s6_copy: "Aktive offentlige repos under FenerHotspur — status, seneste push og direkte links.",
      obs_live: "Live Side ↗",
      obs_repo: "Repo ↗",

      s7_num: "07 / Samlet Smart Søgning",
      s7_h2: "Søg i <em>Alt</em>",
      s7_copy: "Gratis lokal søgning på tværs af Kung-Fu, events, dating-ideer, projekter og privat notesbog.",
      sr_ph: "Søg Wing Tsun, Ip Man, Louisiana, VEGA, Bastard Café...",
      sr_btn: "Søg",
      sr_hint: "Skriv et nøgleord ovenfor.",
      sr_empty: "Ingen resultater for \"{q}\".",

      source_link: "Kilde ↗",
      official_link: "Officiel ↗",
      verified: "Verificeret",
      evergreen: "Altid aktiv",
      footer_note: "Hvid Kampsport Redaktionel · Kun offentlige data · Ingen API-nøgler i frontend"
    }
  };

  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function detectLang() {
    try {
      const q = new URLSearchParams(window.location.search).get("lang");
      if (q && SUPPORTED.includes(q.toLowerCase())) {
        const l = q.toLowerCase();
        localStorage.setItem(LANG_KEY, l);
        return l;
      }
      const saved = localStorage.getItem(LANG_KEY);
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch (_) {}
    return "en";
  }

  let lang = detectLang();
  let kfCat = "all";
  let cphCat = "all";
  const state = { events: [], kungfu: [], dating: {}, projects: [] };

  const t = (k, vars = {}) => {
    const val = (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
    return String(val).replace(/\{(\w+)\}/g, (_, key) => (vars[key] !== undefined ? String(vars[key]) : ""));
  };
  const low = (s) => String(s || "").toLocaleLowerCase(lang === "tr" ? "tr-TR" : (lang === "da" ? "da-DK" : "en-US"));

  const readStore = (k) => { try { return JSON.parse(localStorage.getItem(k) || "[]"); } catch (_) { return []; } };
  const writeStore = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };

  function dPick(key) {
    const base = state.dating[key] || [];
    const loc = state.dating.i18n && state.dating.i18n[lang] && state.dating.i18n[lang][key];
    if (!loc) return base;
    return base.map((item, i) => (typeof item === "string" ? (loc[i] || item) : Object.assign({}, item, loc[i] || {})));
  }

  function applyStaticI18n() {
    document.documentElement.lang = lang;
    document.title = t("page_title");
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (el.getAttribute("data-html") === "true") el.innerHTML = t(k);
      else el.textContent = t(k);
    });
    document.querySelectorAll("[data-ph]").forEach((el) => el.setAttribute("placeholder", t(el.getAttribute("data-ph"))));
    document.querySelectorAll("a[data-subpage]").forEach((a) => a.setAttribute("href", `./${a.getAttribute("data-subpage")}/?lang=${lang}`));
    document.querySelectorAll(".lang-btn[data-lang]").forEach((b) => {
      const active = b.getAttribute("data-lang") === lang;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
  }

  function renderKungFu() {
    const grid = document.getElementById("kf-grid");
    if (!grid) return;
    const filtered = kfCat === "all" ? state.kungfu : state.kungfu.filter((i) => i.category === kfCat);
    grid.innerHTML = filtered.map((i) => `
      <article class="card">
        <div>
          <div class="card-meta">
            <span class="tag ${i.category === "forms" ? "cinnabar" : (i.category === "mindfulness" ? "jade" : "")}">${esc(i.category)}</span>
            <span>${esc(i.era || i.last_verified || "")}</span>
          </div>
          <h3 style="margin-top:12px">${esc(i.title)}</h3>
          <p style="margin-top:8px">${esc(i.summary)}</p>
        </div>
        <div class="card-foot">
          <span>${esc(i.evidence_level || t("verified"))}</span>
          <a href="${esc(i.source_url)}" target="_blank" rel="noopener noreferrer">${esc(t("source_link"))}</a>
        </div>
      </article>`).join("");
  }

  function renderJournal() {
    const logs = readStore(JOURNAL_KEY);
    const list = document.getElementById("journal-list");
    const wkEl = document.getElementById("stat-week");
    const bar = document.getElementById("week-bar");
    const weekAgo = Date.now() - 7 * 86400000;
    const weekLogs = logs.filter((l) => l.ts >= weekAgo);
    if (wkEl) wkEl.textContent = String(weekLogs.length);
    if (bar) {
      const labels = lang === "tr" ? ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] : (lang === "da" ? ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
      const doneDays = new Set(weekLogs.map((l) => (new Date(l.ts).getDay() + 6) % 7));
      bar.innerHTML = labels.map((lb, idx) => `<div class="day-cell ${doneDays.has(idx) ? "done" : ""}">${lb}${doneDays.has(idx) ? " ✓" : ""}</div>`).join("");
    }
    if (!list) return;
    list.innerHTML = logs.length
      ? logs.slice(0, 10).map((l) => `
        <div class="log-item">
          <div>
            <strong>${esc(l.focus)}</strong>
            <small>${esc(l.date)} · ${esc(l.minutes)} min</small>
          </div>
          <button class="log-del" type="button" data-del-log="${esc(l.id)}">${esc(t("j_del"))}</button>
        </div>`).join("")
      : `<p class="hint" style="margin:0">${esc(t("j_empty"))}</p>`;
    list.querySelectorAll("[data-del-log]").forEach((b) => b.addEventListener("click", () => {
      writeStore(JOURNAL_KEY, readStore(JOURNAL_KEY).filter((x) => x.id !== b.getAttribute("data-del-log")));
      renderJournal();
    }));
  }

  function renderEvents() {
    const grid = document.getElementById("cph-grid");
    if (!grid) return;
    const filtered = cphCat === "all" ? state.events : state.events.filter((e) => e.category === cphCat);
    grid.innerHTML = filtered.map((e) => `
      <article class="card">
        <div>
          <div class="card-meta">
            <span class="tag ${e.category === "culture" ? "cinnabar" : (e.category === "dating" ? "jade" : "")}">${esc(e.category)}</span>
            <span>${esc(e.area || e.city || (e.date || t("evergreen")))}</span>
          </div>
          <h3 style="margin-top:12px">${esc(e.title)}</h3>
          <p style="margin-top:8px">${esc(e.summary)}</p>
        </div>
        <div class="card-foot">
          <span>${esc(t("verified"))}: ${esc(e.last_verified || "—")}</span>
          <a href="${esc(e.source_url)}" target="_blank" rel="noopener noreferrer">${esc(t("official_link"))}</a>
        </div>
      </article>`).join("");
  }

  function renderSocial() {
    const pEl = document.getElementById("soc-principles");
    const iEl = document.getElementById("soc-ideas");
    const cEl = document.getElementById("soc-starters");
    if (pEl) pEl.innerHTML = dPick("principles").map((p) => `<li><strong>${esc(p.title)}:</strong> ${esc(p.summary)}</li>`).join("");
    if (iEl) iEl.innerHTML = dPick("first_date_ideas").map((i) => `<li><strong>${esc(i.title)}</strong> (${esc(i.area)}) — <a href="${esc(i.source_url)}" target="_blank" rel="noopener noreferrer" style="color:var(--cinnabar)">${esc(t("official_link"))}</a></li>`).join("");
    if (cEl) cEl.innerHTML = dPick("conversation_starters").map((s) => `<li>${esc(s)}</li>`).join("");
  }

  function renderNotebook() {
    const notes = readStore(NOTES_KEY);
    const list = document.getElementById("note-list");
    if (!list) return;
    list.innerHTML = notes.length
      ? notes.slice(0, 15).map((n) => `
        <div class="log-item">
          <div>
            <span class="tag jade" style="display:inline-block;margin-bottom:6px;font-family:var(--mono);font-size:0.62rem;text-transform:uppercase">${esc(n.tag)}</span>
            <strong>${esc(n.title)}</strong>
            <p style="font-size:0.88rem;color:var(--ink-soft);margin-top:4px">${esc(n.body)}</p>
            <small>${esc(n.date)}</small>
          </div>
          <button class="log-del" type="button" data-del-note="${esc(n.id)}">${esc(t("j_del"))}</button>
        </div>`).join("")
      : `<p class="hint" style="margin:0">${esc(t("n_empty"))}</p>`;
    list.querySelectorAll("[data-del-note]").forEach((b) => b.addEventListener("click", () => {
      writeStore(NOTES_KEY, readStore(NOTES_KEY).filter((x) => x.id !== b.getAttribute("data-del-note")));
      renderNotebook();
    }));
  }

  function renderObservatory() {
    const grid = document.getElementById("obs-grid");
    if (!grid) return;
    grid.innerHTML = state.projects.map((p) => `
      <article class="card">
        <div>
          <div class="card-meta">
            <span class="tag">${esc(p.language)}</span>
            <span>${esc(p.pushed_at)}</span>
          </div>
          <h3 style="margin-top:12px">${esc(p.name)}</h3>
          <p style="margin-top:8px">${esc(p.description)}</p>
        </div>
        <div class="card-foot">
          ${p.pages_url ? `<a href="${esc(p.pages_url)}" target="_blank" rel="noopener noreferrer">${esc(t("obs_live"))}</a>` : `<span>${esc(p.default_branch)}</span>`}
          <a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(t("obs_repo"))}</a>
        </div>
      </article>`).join("");
  }

  function runSearch(q) {
    const out = document.getElementById("sr-results");
    if (!out) return;
    const query = String(q || "").trim();
    if (!query) { out.innerHTML = `<p class="hint">${esc(t("sr_hint"))}</p>`; return; }
    const tokens = low(query).split(/\s+/).filter((w) => w.length >= 2);
    const pool = [
      ...state.kungfu.map((x) => ({ kind: "Kung-Fu", title: x.title, desc: x.summary, url: x.source_url, hay: `${x.title} ${x.summary} ${x.category} ${(x.tags || []).join(" ")}` })),
      ...state.events.map((x) => ({ kind: "Copenhagen", title: x.title, desc: x.summary, url: x.source_url, hay: `${x.title} ${x.summary} ${x.category} ${x.area || ""}` })),
      ...(state.dating.first_date_ideas || []).map((x) => ({ kind: "Social", title: x.title, desc: x.description, url: x.source_url, hay: `${x.title} ${x.description} ${x.area}` })),
      ...state.projects.map((x) => ({ kind: "GitHub", title: x.name, desc: x.description, url: x.url, hay: `${x.name} ${x.description} ${x.language}` })),
      ...readStore(NOTES_KEY).map((x) => ({ kind: "Notebook", title: x.title, desc: x.body, url: "#notebook", hay: `${x.title} ${x.body} ${x.tag}` }))
    ];
    const hits = pool.filter((item) => tokens.every((tok) => low(item.hay).includes(tok))).slice(0, 12);
    out.innerHTML = hits.length
      ? `<div class="grid-3">` + hits.map((h) => `
          <article class="card">
            <div>
              <div class="card-meta"><span class="tag cinnabar">${esc(h.kind)}</span></div>
              <h3 style="margin-top:10px;font-size:1.25rem">${esc(h.title)}</h3>
              <p style="margin-top:6px">${esc(h.desc)}</p>
            </div>
            <div class="card-foot"><span></span><a href="${esc(h.url)}" ${h.url.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""}>${esc(t("source_link"))}</a></div>
          </article>`).join("") + `</div>`
      : `<p class="hint">${esc(t("sr_empty", { q: query }))}</p>`;
  }

  function renderAll() {
    applyStaticI18n();
    renderKungFu();
    renderJournal();
    renderEvents();
    renderSocial();
    renderNotebook();
    renderObservatory();
  }

  function setLang(l) {
    if (!SUPPORTED.includes(l)) return;
    lang = l;
    try { localStorage.setItem(LANG_KEY, l); } catch (_) {}
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", l);
      window.history.replaceState({}, "", url.toString());
    } catch (_) {}
    renderAll();
  }

  async function init() {
    // Load bundled inline snapshot if present (for standalone Canvas preview), else fetch live JSON
    if (window.__EDITORIAL_DATA__) {
      state.events = window.__EDITORIAL_DATA__.events || [];
      state.kungfu = window.__EDITORIAL_DATA__.kungfu || [];
      state.dating = window.__EDITORIAL_DATA__.dating || {};
      state.projects = window.__EDITORIAL_DATA__.projects || [];
    } else {
      const [ev, kf, dt, pr] = await Promise.all([
        fetch("./data/events.json").then((r) => r.json()).catch(() => ({ events: [] })),
        fetch("./data/kungfu.json").then((r) => r.json()).catch(() => ({ items: [] })),
        fetch("./data/dating_intelligence.json").then((r) => r.json()).catch(() => ({})),
        fetch("./data/projects.json").then((r) => r.json()).catch(() => ({ featured: [] }))
      ]);
      state.events = ev.events || [];
      state.kungfu = kf.items || [];
      state.dating = dt || {};
      state.projects = pr.featured || [];
      const upd = document.getElementById("stat-updated");
      if (upd && ev.updated_at) upd.textContent = ev.updated_at.slice(0, 10);
    }

    const setEl = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v); };
    setEl("stat-events", state.events.length);
    setEl("stat-kf", state.kungfu.length);
    setEl("stat-repos", window.__EDITORIAL_DATA__ ? window.__EDITORIAL_DATA__.totalRepos : state.projects.length);

    // Language switchers
    document.querySelectorAll(".lang-btn[data-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.getAttribute("data-lang"))));

    // Mobile drawer
    const mt = document.getElementById("menu-toggle");
    const md = document.getElementById("mobile-drawer");
    if (mt && md) {
      mt.addEventListener("click", () => {
        const open = md.classList.toggle("open");
        mt.setAttribute("aria-expanded", String(open));
      });
      md.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { md.classList.remove("open"); mt.setAttribute("aria-expanded", "false"); }));
    }

    // Kung-Fu tabs
    document.querySelectorAll("[data-kf-tab]").forEach((btn) => btn.addEventListener("click", () => {
      kfCat = btn.getAttribute("data-kf-tab");
      document.querySelectorAll("[data-kf-tab]").forEach((x) => { x.classList.toggle("active", x === btn); x.setAttribute("aria-pressed", String(x === btn)); });
      renderKungFu();
    }));

    // Copenhagen tabs
    document.querySelectorAll("[data-cph-tab]").forEach((btn) => btn.addEventListener("click", () => {
      cphCat = btn.getAttribute("data-cph-tab");
      document.querySelectorAll("[data-cph-tab]").forEach((x) => { x.classList.toggle("active", x === btn); x.setAttribute("aria-pressed", String(x === btn)); });
      renderEvents();
    }));

    // Journal form
    const jf = document.getElementById("journal-form");
    if (jf) jf.addEventListener("submit", (e) => {
      e.preventDefault();
      const focus = document.getElementById("j-focus").value.trim();
      const minutes = parseInt(document.getElementById("j-minutes").value, 10) || 20;
      if (!focus) return;
      const logs = readStore(JOURNAL_KEY);
      logs.unshift({ id: String(Date.now()), ts: Date.now(), date: new Date().toISOString().slice(0, 10), focus, minutes });
      writeStore(JOURNAL_KEY, logs);
      jf.reset();
      renderJournal();
    });

    // Notebook form
    const nf = document.getElementById("note-form");
    if (nf) nf.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("n-title").value.trim();
      const tag = document.getElementById("n-tag").value;
      const body = document.getElementById("n-body").value.trim();
      if (!title || !body) return;
      const notes = readStore(NOTES_KEY);
      notes.unshift({ id: String(Date.now()), date: new Date().toISOString().slice(0, 10), title, tag, body });
      writeStore(NOTES_KEY, notes);
      nf.reset();
      renderNotebook();
    });

    // Notebook JSON export
    const ex = document.getElementById("n-export");
    if (ex) ex.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(readStore(NOTES_KEY), null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "sefkan-private-notebook.json";
      a.click();
    });

    // Search form
    const sf = document.getElementById("sr-form");
    const si = document.getElementById("sr-input");
    if (sf && si) {
      sf.addEventListener("submit", (e) => { e.preventDefault(); runSearch(si.value); });
      si.addEventListener("input", () => runSearch(si.value));
    }

    renderAll();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
