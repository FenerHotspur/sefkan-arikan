/* Home page: projects, social, city, Kung Fu, private notes. Danish, English and Turkish. */
(() => {
  const JOURNAL_KEY = "sefkan_training_journal_v1";
  const NOTES_KEY = "sefkan_private_notebook_v1";
  const SUPPORTED = ["en", "tr", "da"];

  const I18N = {
    en: {
      page_title: "Sefkan Arıkan — games, television and street films from Copenhagen",
      skip: "Skip to content",
      brand_sub: "Games · Television · Copenhagen",
      pg_day_t: "My day in the Nordics",
      pg_day_d: "Weather, verified events, good news and official city guides for Copenhagen, Aarhus, Malmö, Stockholm, Oslo and Helsinki.",
      top_kungfu: "Kung Fu",
      top_city: "City",
      top_social: "Social",
      top_notes: "Notes",
      top_code: "Projects",
      top_search: "Search",
      pg_tb_t: "Mental Toolbox",
      pg_tb_d: "Journals, thought tools, mentors and a guided qigong routine.",
      pg_wb_t: "Well-being",
      pg_wb_d: "Evidence-based well-being guides with clear safety boundaries and a private weekly reflection.",
      pg_mind_t: "Human Mind",
      pg_mind_d: "The Human Mind Project — great minds, guided exercises and a private daily training space.",
      hero_issue: "Sefkan Arıkan · Copenhagen",
      lv_h2: "The World <em>Today</em>",
      lv_copy: "Selected good news from named sources, collected automatically every few hours. Headlines are shown in the language of the source.",
      mk_gj: "YouTube · street videos from Copenhagen",
      mk_ba: "YouTube · Nordic humour and everyday oddities",
      mk_tv: "Webshop for dogs and cats · opening soon",
      hel_t: "Talk with Helium",
      hel_d: "Calm mental training by voice, with guided exercises. An AI, not a psychologist.",
      hel_cta: "Open Helium",
      hero_h1: "Games, television and <em>street films</em> from Copenhagen.",
      hero_lead: "I build games and TV apps, film the city for two YouTube channels and train Wing Tsun. You will find the work here, along with a daily page about Copenhagen.",
      s1_h2: "Hello, I am Sefkan",
      s2_h2: "Kung Fu and <em>Wing Tsun</em>",
      s2_copy: "Forms, history and masters. Legends are marked as legends, and research as research.",
      kf_cap: "Notebook and seal, illustration",
      kf_prose_h: "Structure before force. Clarity before speed.",
      kf_prose_p1: "Wing Tsun is about geometry: the centre line, balance and staying relaxed under pressure.",
      kf_prose_p2: "Every card says how well its claim is documented, from peer-reviewed research to oral tradition.",
      tab_all: "All",
      tab_forms: "Forms",
      tab_wc: "Principles",
      tab_history: "History",
      tab_masters: "Masters",
      tab_mind: "Mindfulness",
      j_title: "Training journal",
      pg_h2: "More <em>on this site</em>",
      pg_copy: "Ten pages with their own subject. All of them in Danish, English and Turkish.",
      pg_radar_t: "Daily Radar",
      pg_radar_d: "Today's verified events, knowledge and sources at a glance.",
      pg_cph_t: "Copenhagen",
      pg_cph_d: "Concerts, cinema, exhibitions and city life directory.",
      pg_kf_t: "Kung Fu",
      pg_kf_d: "Wing Tsun forms, history and the knowledge library.",
      pg_culture_t: "Culture",
      pg_culture_d: "Art, film and cultural events in Copenhagen.",
      pg_dating_t: "Dating and social life",
      pg_dating_d: "Date ideas, places to meet people and exercises for the nervous.",
      pg_ai_t: "Search the data",
      pg_ai_d: "Search across every dataset on the platform.",
      j_hint: "Stored only in your browser.",
      j_focus_ph: "Session focus (e.g. Siu Nim Tau alignment, footwork, MBSR)",
      j_min_ph: "Minutes",
      j_add: "Save session",
      j_empty: "No sessions yet. Write the first one above.",
      j_del: "Remove",
      s3_h2: "Out in the <em>city</em>",
      s3_copy: "Concerts, exhibitions, film and get-togethers in and around Copenhagen, with a link to the organiser each time.",
      cph_cap: "Gallery courtyard, illustration",
      cph_h: "Every event has a source",
      cph_p: "Events that are over disappear by themselves. Beside each one you can see who published it and when it was last checked.",
      cph_all: "All",
      cph_cph: "Copenhagen",
      cph_cult: "Culture",
      cph_dat: "Social",
      s4_h2: "Meeting <em>people</em>",
      s4_copy: "Places to go, something to talk about and a few ground rules. For friendship as much as for dating.",
      soc_p_t: "Core principles",
      soc_i_t: "First-date ideas in Copenhagen",
      soc_c_t: "Conversation starters",
      s5_h2: "Your own <em>notes</em>",
      s5_copy: "A quiet place to write. Nothing leaves your browser.",
      n_title: "New note",
      n_hint: "Saved on this device only. You can export everything as a file.",
      n_title_ph: "Title",
      n_tag_sel: "Reflection",
      n_tag_goal: "Goal",
      n_tag_study: "Kung Fu",
      n_tag_rev: "Weekly Review",
      n_body_ph: "What is on your mind?",
      n_save: "Save Note",
      n_export: "Export",
      n_empty: "No notes yet.",
      s6_h2: "What I am <em>building</em>",
      s6_copy: "Games, television and small tools. Each project says how far it has come, and the pictures are from the projects themselves.",
      obs_live: "Open ↗",
      obs_repo: "Code ↗",
      s7_h2: "Search <em>everything</em>",
      s7_copy: "Projects, events, Kung Fu, date ideas and your own notes. The search runs in your browser.",
      sr_ph: "Try Wing Tsun, VEGA or Aether9",
      sr_btn: "Search",
      sr_hint: "Write a word above.",
      sr_empty: "Nothing found for “{q}”.",
      source_link: "Source ↗",
      official_link: "Official ↗",
      verified: "Verified",
      evergreen: "Evergreen",
      footer_note: "Public sources only. No cookies, no tracking.",
      top_about: "About",
      cta_work: "See the projects",
      cta_about: "About me",
      st_active: "In progress",
      st_released: "Released",
      st_experimental: "Experiment",
      pr_more: "Show all projects",
      k_game: "Game",
      k_tv: "Television",
      k_web: "Web",
      id_p1: "I live in Copenhagen and make games set in Danish neighbourhoods, televisions that behave like televisions, and films from the street.",
      id_p2: "I train Wing Tsun. Structure comes before force there, and I try to build software the same way.",
      id_p3: "This site collects news, events and weather from sources named beside each item. What you write or save here stays in your own browser.",
      find_t: "Find me here",
      find_p: "Write in the comments on YouTube, or open an issue on GitHub if something here is wrong.",
      mk_gh: "All code and open issues · FenerHotspur",
      soc_next: "Another question",
      soc_all: "See all the questions",
      soc_r_t: "Where to find company",
      soc_more: "More about dating, profiles and confidence →",
      soc_err: "This part could not be loaded. Reload the page to try again.",
      free: "Free",
      cph_more: "The whole Copenhagen directory →",
      kf_more: "The whole library →",
      j_week: "{n} sessions in the last 7 days",
      kd_kf: "Kung Fu",
      kd_ev: "Copenhagen",
      kd_so: "Social",
      kd_pr: "Project",
      kd_no: "Note",
      min: "min",
      load_err: "This list could not be loaded. Reload the page to try again.",
      footer_src: "Sources and privacy ↗"
    },
    da: {
      page_title: "Sefkan Arıkan — spil, fjernsyn og gadefilm fra København",
      skip: "Spring til indhold",
      brand_sub: "Spil · Fjernsyn · København",
      pg_day_t: "Min dag i Norden",
      pg_day_d: "Vejr, verificerede begivenheder, gode nyheder og officielle byguider for København, Aarhus, Malmö, Stockholm, Oslo og Helsinki.",
      top_kungfu: "Kung Fu",
      top_city: "Byen",
      top_social: "Socialt",
      top_notes: "Noter",
      top_code: "Projekter",
      top_search: "Søg",
      pg_tb_t: "Mental Værktøjskasse",
      pg_tb_d: "Dagbøger, tankeværktøjer, mentorer og guidet qigong.",
      pg_wb_t: "Trivsel",
      pg_wb_d: "Evidensbaserede trivselsguider med klare sikkerhedsgrænser og en privat ugentlig refleksion.",
      pg_mind_t: "Menneskets sind",
      pg_mind_d: "Menneskets Sind-projektet — store tænkere, guidede øvelser og et privat dagligt træningsrum.",
      hero_issue: "Sefkan Arıkan · København",
      lv_h2: "Verden <em>i dag</em>",
      lv_copy: "Udvalgte gode nyheder fra navngivne kilder, hentet automatisk med få timers mellemrum. Overskrifter vises på kildens sprog.",
      mk_gj: "YouTube · gadevideoer fra København",
      mk_ba: "YouTube · nordisk humor og skæv hverdag",
      mk_tv: "Webshop til hunde og katte · åbner snart",
      hel_t: "Tal med Helium",
      hel_d: "Rolig mental træning med stemme og guidede øvelser. En AI, ikke en psykolog.",
      hel_cta: "Åbn Helium",
      hero_h1: "Spil, fjernsyn og <em>gadefilm</em> fra København.",
      hero_lead: "Jeg bygger spil og tv-apps, filmer byen til to YouTube-kanaler og træner Wing Tsun. Her finder du arbejdet og en daglig side om København.",
      s1_h2: "Hej, jeg hedder Sefkan",
      s2_h2: "Kung Fu og <em>Wing Tsun</em>",
      s2_copy: "Former, historie og mestre. Legender står som legender og forskning som forskning.",
      kf_cap: "Notesbog og segl, illustration",
      kf_prose_h: "Struktur før kraft. Klarhed før fart.",
      kf_prose_p1: "Wing Tsun handler om geometri: centerlinjen, balancen og at blive afslappet under pres.",
      kf_prose_p2: "På hvert kort står der, hvor godt oplysningen er dokumenteret, fra fagfællebedømt forskning til mundtlig tradition.",
      tab_all: "Alle",
      tab_forms: "Former",
      tab_wc: "Principper",
      tab_history: "Historie",
      tab_masters: "Mestre",
      tab_mind: "Mindfulness",
      j_title: "Træningsdagbog",
      pg_h2: "Mere <em>på siden</em>",
      pg_copy: "Ti sider med hver sit emne. Alle på dansk, engelsk og tyrkisk.",
      pg_radar_t: "Daglig Radar",
      pg_radar_d: "Dagens verificerede begivenheder, viden og kilder på ét blik.",
      pg_cph_t: "København",
      pg_cph_d: "Koncerter, film, udstillinger og byliv samlet ét sted.",
      pg_kf_t: "Kung Fu",
      pg_kf_d: "Wing Tsun-former, historie og vidensbibliotek.",
      pg_culture_t: "Kultur",
      pg_culture_d: "Kunst, film og kulturbegivenheder i København.",
      pg_dating_t: "Dates og socialt liv",
      pg_dating_d: "Idéer til dates, steder at møde andre og øvelser til de nervøse.",
      pg_ai_t: "Søg i data",
      pg_ai_d: "Søg på tværs af alle platformens datasæt.",
      j_hint: "Gemmes kun i din browser.",
      j_focus_ph: "Fokus (fx Siu Nim Tau, fodarbejde, MBSR)",
      j_min_ph: "Minutter",
      j_add: "Gem træning",
      j_empty: "Ingen træninger endnu. Skriv den første ovenfor.",
      j_del: "Fjern",
      s3_h2: "Ude i <em>byen</em>",
      s3_copy: "Koncerter, udstillinger, film og fællesskaber i og omkring København. Hver gang med link til arrangøren.",
      cph_cap: "Gårdhave ved et galleri, illustration",
      cph_h: "Hvert arrangement har en kilde",
      cph_p: "Arrangementer, der er slut, forsvinder af sig selv. Ved hvert af dem kan du se, hvem der står bag, og hvornår det sidst er tjekket.",
      cph_all: "Alle",
      cph_cph: "København",
      cph_cult: "Kultur",
      cph_dat: "Socialt",
      s4_h2: "Mød <em>nogen</em>",
      s4_copy: "Steder at gå hen, noget at tale om og et par grundregler. Til venskaber lige så meget som til dates.",
      soc_p_t: "Grundregler",
      soc_i_t: "Idéer til første date i København",
      soc_c_t: "Noget at spørge om",
      s5_h2: "Dine egne <em>noter</em>",
      s5_copy: "Et roligt sted at skrive. Intet forlader din browser.",
      n_title: "Ny note",
      n_hint: "Gemmes kun på denne enhed. Du kan eksportere det hele som en fil.",
      n_title_ph: "Titel",
      n_tag_sel: "Refleksion",
      n_tag_goal: "Mål",
      n_tag_study: "Kung Fu",
      n_tag_rev: "Ugeoversigt",
      n_body_ph: "Hvad har du på hjerte?",
      n_save: "Gem note",
      n_export: "Eksportér",
      n_empty: "Ingen noter endnu.",
      s6_h2: "Det, jeg <em>bygger</em>",
      s6_copy: "Spil, fjernsyn og små værktøjer. Ved hvert projekt står der, hvor langt det er, og billederne er fra projekterne selv.",
      obs_live: "Åbn ↗",
      obs_repo: "Kode ↗",
      s7_h2: "Søg i <em>det hele</em>",
      s7_copy: "Projekter, arrangementer, Kung Fu, idéer til dates og dine egne noter. Søgningen foregår i din browser.",
      sr_ph: "Prøv Wing Tsun, VEGA eller Aether9",
      sr_btn: "Søg",
      sr_hint: "Skriv et ord ovenfor.",
      sr_empty: "Ingen resultater for ”{q}”.",
      source_link: "Kilde ↗",
      official_link: "Officiel ↗",
      verified: "Verificeret",
      evergreen: "Altid aktiv",
      footer_note: "Kun offentlige kilder. Ingen cookies, ingen sporing.",
      top_about: "Om mig",
      cta_work: "Se projekterne",
      cta_about: "Om mig",
      st_active: "I gang",
      st_released: "Udgivet",
      st_experimental: "Eksperiment",
      pr_more: "Vis alle projekter",
      k_game: "Spil",
      k_tv: "Fjernsyn",
      k_web: "Web",
      id_p1: "Jeg bor i København og laver spil, der foregår i danske kvarterer, fjernsyn, der opfører sig som fjernsyn, og film fra gaden.",
      id_p2: "Jeg træner Wing Tsun. Dér kommer struktur før kraft, og sådan prøver jeg også at bygge software.",
      id_p3: "Siden samler nyheder, arrangementer og vejr fra kilder, der står ved hvert indslag. Det, du skriver eller gemmer her, bliver i din egen browser.",
      find_t: "Find mig her",
      find_p: "Skriv i kommentarerne på YouTube, eller opret et issue på GitHub, hvis noget her er forkert.",
      mk_gh: "Al kode og åbne issues · FenerHotspur",
      soc_next: "Et nyt spørgsmål",
      soc_all: "Se alle spørgsmålene",
      soc_r_t: "Steder, hvor man møder andre",
      soc_more: "Mere om dates, profiler og selvtillid →",
      soc_err: "Denne del kunne ikke hentes. Genindlæs siden for at prøve igen.",
      free: "Gratis",
      cph_more: "Hele Københavnsoversigten →",
      kf_more: "Hele biblioteket →",
      j_week: "{n} træninger de seneste 7 dage",
      kd_kf: "Kung Fu",
      kd_ev: "København",
      kd_so: "Socialt",
      kd_pr: "Projekt",
      kd_no: "Note",
      min: "min.",
      load_err: "Listen kunne ikke hentes. Genindlæs siden for at prøve igen.",
      footer_src: "Kilder og privatliv ↗"
    },
    tr: {
      page_title: "Sefkan Arıkan — Kopenhag'dan oyunlar, televizyon ve sokak filmleri",
      skip: "İçeriğe atla",
      brand_sub: "Oyun · Televizyon · Kopenhag",
      pg_day_t: "Kuzey'de günüm",
      pg_day_d: "Kopenhag, Aarhus, Malmö, Stockholm, Oslo ve Helsinki için hava, doğrulanmış etkinlikler, iyi haberler ve resmi şehir rehberleri.",
      top_kungfu: "Kung Fu",
      top_city: "Şehir",
      top_social: "Sosyal",
      top_notes: "Notlar",
      top_code: "Projeler",
      top_search: "Ara",
      pg_tb_t: "Zihinsel Araç Kutusu",
      pg_tb_d: "Günlükler, düşünce araçları, mentorlar ve rehberli qigong.",
      pg_wb_t: "İyi Oluş",
      pg_wb_d: "Net güvenlik sınırlarıyla kanıta dayalı iyi oluş rehberleri ve gizli haftalık değerlendirme.",
      pg_mind_t: "İnsan Zihni",
      pg_mind_d: "İnsan Zihni Projesi — büyük düşünürler, rehberli egzersizler ve gizli günlük antrenman alanı.",
      hero_issue: "Sefkan Arıkan · Kopenhag",
      lv_h2: "Dünyada <em>Bugün</em>",
      lv_copy: "Adı belli kaynaklardan seçilmiş iyi haberler, birkaç saatte bir otomatik toplanır. Başlıklar kaynağın dilinde gösterilir.",
      mk_gj: "YouTube · Kopenhag sokak videoları",
      mk_ba: "YouTube · İskandinav mizahı ve tuhaf gündelik hayat",
      mk_tv: "Kedi ve köpek ürünleri mağazası · yakında açılıyor",
      hel_t: "Helium ile konuş",
      hel_d: "Sesli, sakin zihinsel antrenman ve rehberli egzersizler. Yapay zekâ, psikolog değil.",
      hel_cta: "Helium'u aç",
      hero_h1: "Kopenhag'dan oyunlar, televizyon ve <em>sokak filmleri</em>.",
      hero_lead: "Oyunlar ve TV uygulamaları geliştiriyorum, iki YouTube kanalı için şehri çekiyorum ve Wing Tsun çalışıyorum. İşlerim ve her gün yenilenen bir Kopenhag sayfası burada.",
      s1_h2: "Merhaba, ben Sefkan",
      s2_h2: "Kung Fu ve <em>Wing Tsun</em>",
      s2_copy: "Formlar, tarih ve ustalar. Efsane efsane olarak, araştırma araştırma olarak işaretli.",
      kf_cap: "Defter ve mühür, illüstrasyon",
      kf_prose_h: "Kuvvetten önce yapı. Hızdan önce netlik.",
      kf_prose_p1: "Wing Tsun geometriyle ilgilidir: merkez hattı, denge ve baskı altında gevşek kalmak.",
      kf_prose_p2: "Her kartta bilginin ne kadar belgeli olduğu yazar: hakemli araştırmadan sözlü geleneğe kadar.",
      tab_all: "Tümü",
      tab_forms: "Formlar",
      tab_wc: "İlkeler",
      tab_history: "Tarih",
      tab_masters: "Ustalar",
      tab_mind: "Farkındalık",
      j_title: "Antrenman günlüğü",
      pg_h2: "Sitede <em>dahası</em>",
      pg_copy: "Her biri ayrı konuda on sayfa. Hepsi Danca, İngilizce ve Türkçe.",
      pg_radar_t: "Günlük Radar",
      pg_radar_d: "Bugünün doğrulanmış etkinlikleri, bilgileri ve kaynakları tek bakışta.",
      pg_cph_t: "Kopenhag",
      pg_cph_d: "Konser, sinema, sergi ve şehir hayatı rehberi.",
      pg_kf_t: "Kung Fu",
      pg_kf_d: "Wing Tsun formları, tarihi ve bilgi kütüphanesi.",
      pg_culture_t: "Kültür",
      pg_culture_d: "Kopenhag'da sanat, film ve kültür etkinlikleri.",
      pg_dating_t: "Flört ve sosyal hayat",
      pg_dating_d: "Buluşma fikirleri, insanlarla tanışılacak yerler ve heyecanlananlar için alıştırmalar.",
      pg_ai_t: "Verilerde ara",
      pg_ai_d: "Platformdaki tüm veri setlerinde arama.",
      j_hint: "Yalnızca tarayıcında saklanır.",
      j_focus_ph: "Çalışma odağı (ör. Siu Nim Tau hizalanma, ayak çalışması, MBSR)",
      j_min_ph: "Dakika",
      j_add: "Antrenmanı kaydet",
      j_empty: "Henüz antrenman yok. İlkini yukarıya yaz.",
      j_del: "Sil",
      s3_h2: "Şehirde <em>dışarıda</em>",
      s3_copy: "Kopenhag ve çevresinde konser, sergi, film ve buluşmalar. Her birinde düzenleyenin bağlantısı var.",
      cph_cap: "Galeri avlusu, illüstrasyon",
      cph_h: "Her etkinliğin bir kaynağı var",
      cph_p: "Biten etkinlikler kendiliğinden kaybolur. Her birinin yanında kimin yayımladığını ve en son ne zaman kontrol edildiğini görürsün.",
      cph_all: "Tümü",
      cph_cph: "Kopenhag",
      cph_cult: "Kültür",
      cph_dat: "Sosyal",
      s4_h2: "İnsanlarla <em>tanışmak</em>",
      s4_copy: "Gidilecek yerler, konuşacak konular ve birkaç temel kural. Flört kadar arkadaşlık için de.",
      soc_p_t: "Temel ilkeler",
      soc_i_t: "Kopenhag için ilk buluşma fikirleri",
      soc_c_t: "Sohbet başlatacak sorular",
      s5_h2: "Kendi <em>notların</em>",
      s5_copy: "Yazmak için sakin bir yer. Hiçbir şey tarayıcından çıkmaz.",
      n_title: "Yeni not",
      n_hint: "Yalnızca bu cihazda saklanır. Hepsini dosya olarak dışa aktarabilirsin.",
      n_title_ph: "Başlık",
      n_tag_sel: "Düşünce",
      n_tag_goal: "Hedef",
      n_tag_study: "Kung Fu",
      n_tag_rev: "Haftalık Değerlendirme",
      n_body_ph: "Aklında ne var?",
      n_save: "Notu Kaydet",
      n_export: "Dışa aktar",
      n_empty: "Henüz not yok.",
      s6_h2: "Neler <em>yapıyorum</em>",
      s6_copy: "Oyunlar, televizyon ve küçük araçlar. Her projede ne aşamada olduğu yazıyor; görseller projelerin kendisinden.",
      obs_live: "Aç ↗",
      obs_repo: "Kod ↗",
      s7_h2: "Her şeyde <em>ara</em>",
      s7_copy: "Projeler, etkinlikler, Kung Fu, buluşma fikirleri ve kendi notların. Arama tarayıcında çalışır.",
      sr_ph: "Wing Tsun, VEGA ya da Aether9 dene",
      sr_btn: "Ara",
      sr_hint: "Yukarıya bir kelime yaz.",
      sr_empty: "“{q}” için sonuç yok.",
      source_link: "Kaynak ↗",
      official_link: "Resmî ↗",
      verified: "Doğrulandı",
      evergreen: "Sürekli",
      footer_note: "Yalnızca açık kaynaklar. Çerez yok, izleme yok.",
      top_about: "Hakkımda",
      cta_work: "Projelere bak",
      cta_about: "Hakkımda",
      st_active: "Geliştiriliyor",
      st_released: "Yayınlandı",
      st_experimental: "Deneysel",
      pr_more: "Tüm projeleri göster",
      k_game: "Oyun",
      k_tv: "Televizyon",
      k_web: "Web",
      id_p1: "Kopenhag'da yaşıyorum. Danimarka mahallelerinde geçen oyunlar, televizyon gibi davranan televizyonlar ve sokaktan filmler yapıyorum.",
      id_p2: "Wing Tsun çalışıyorum. Orada yapı kuvvetten önce gelir; yazılımı da böyle kurmaya çalışıyorum.",
      id_p3: "Bu site haberleri, etkinlikleri ve havayı, her kaydın yanında adı yazan kaynaklardan toplar. Burada yazdıkların ve kaydettiklerin kendi tarayıcında kalır.",
      find_t: "Beni burada bul",
      find_p: "YouTube'da yorum yaz ya da burada bir hata görürsen GitHub'da issue aç.",
      mk_gh: "Tüm kod ve açık kayıtlar · FenerHotspur",
      soc_next: "Başka bir soru",
      soc_all: "Tüm soruları gör",
      soc_r_t: "İnsanlarla buluşulan yerler",
      soc_more: "Flört, profil ve özgüven hakkında daha fazlası →",
      soc_err: "Bu bölüm yüklenemedi. Yeniden denemek için sayfayı yenile.",
      free: "Ücretsiz",
      cph_more: "Kopenhag rehberinin tamamı →",
      kf_more: "Kütüphanenin tamamı →",
      j_week: "Son 7 günde {n} antrenman",
      kd_kf: "Kung Fu",
      kd_ev: "Kopenhag",
      kd_so: "Sosyal",
      kd_pr: "Proje",
      kd_no: "Not",
      min: "dk",
      load_err: "Liste yüklenemedi. Yeniden denemek için sayfayı yenile.",
      footer_src: "Kaynaklar ve gizlilik ↗"
    }
  };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safe = (u) => (/^https:\/\//.test(u || "") ? esc(u) : "#");
  const $ = (id) => document.getElementById(id);
  const LOCALE = { en: "en-GB", tr: "tr-TR", da: "da-DK" };
  const OUT = 'target="_blank" rel="noopener noreferrer"';

  // The page head has already settled the language (address, saved choice, browser) in <html lang>.
  let lang = SUPPORTED.includes(document.documentElement.lang) ? document.documentElement.lang : "en";
  let kfCat = "all", cphCat = "all", prCat = "all", allProjects = false, question = null;
  const LIMIT = 6; // cards per list on this page; the subpages show everything
  const state = { events: null, kungfu: null, dating: null, projects: null }; // null = not loaded, false = failed

  const t = (k, vars = {}) => String((I18N[lang] && I18N[lang][k]) || I18N.en[k] || k).replace(/\{(\w+)\}/g, (_, x) => (vars[x] !== undefined ? String(vars[x]) : ""));
  const low = (s) => String(s || "").toLocaleLowerCase(LOCALE[lang]);
  const readStore = (k) => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? v : []; } catch (_) { return []; } };
  const writeStore = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* private mode */ } };
  const day = (s) => { const d = new Date(String(s).slice(0, 10) + "T12:00:00Z"); return Number.isNaN(d.getTime()) ? String(s || "") : new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(d); };
  const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date());

  function dPick(key) {
    const d = state.dating || {}, base = d[key] || [], loc = d.i18n && d.i18n[lang] && d.i18n[lang][key];
    return loc ? base.map((x, i) => (typeof x === "string" ? loc[i] || x : { ...x, ...(loc[i] || {}) })) : base;
  }
  const failed = (key = "load_err") => `<p class="notice" role="status">${esc(t(key))}</p>`;

  function applyStaticI18n() {
    document.title = t("page_title");
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (el.getAttribute("data-html") === "true") el.innerHTML = t(k); else el.textContent = t(k);
    });
    document.querySelectorAll("[data-ph]").forEach((el) => el.setAttribute("placeholder", t(el.getAttribute("data-ph"))));
  }

  /* ---------- Projects ---------- */
  function renderProjects() {
    const grid = $("obs-grid"), more = $("obs-more");
    if (!grid || state.projects === null) return;
    if (state.projects === false) { grid.innerHTML = failed(); more.hidden = true; return; }
    const list = state.projects.filter((p) => prCat === "all" || p.status === prCat);
    const show = allProjects || prCat !== "all" ? list : list.slice(0, 5);
    more.hidden = show.length === list.length;
    grid.innerHTML = show.map((p) => `
      <article class="work-i">
        ${p.image ? `<img src="./${esc(p.image)}" alt="" width="800" height="450" loading="lazy" decoding="async" />` : `<div class="work-blank" aria-hidden="true">${esc(p.name)}</div>`}
        <div class="work-t">
          <p class="work-m"><span class="st st-${esc(p.status)}">${esc(t("st_" + p.status))}</span> ${esc(t("k_" + p.kind))}</p>
          <h3>${esc(p.name)}</h3>
          <p class="work-p">${esc(p.purpose[lang] || p.purpose.en)}</p>
          <p>${esc(p.summary[lang] || p.summary.en)}</p>
          <p class="work-l">${p.pages_url ? `<a href="${safe(p.pages_url)}" ${OUT} aria-label="${esc(t("obs_live").replace(" ↗", "") + ": " + p.name)}">${esc(t("obs_live"))}</a>` : ""}<a href="${safe(p.url)}" ${OUT} aria-label="${esc(t("obs_repo").replace(" ↗", "") + ": " + p.name)}">${esc(t("obs_repo"))}</a><span translate="no">${esc(p.language)}</span></p>
        </div>
      </article>`).join("");
  }

  /* ---------- Social ---------- */
  function renderSocial() {
    if (state.dating === null) return;
    if (state.dating === false) { $("soc-ideas").innerHTML = `<li>${failed("soc_err")}</li>`; $("soc-question").textContent = ""; $("soc-next").hidden = true; document.querySelector(".so-all").hidden = document.querySelector(".so-two").hidden = true; return; }
    const starters = dPick("conversation_starters");
    if (question === null) question = Math.floor(Date.now() / 864e5) % starters.length; // a new one each day
    $("soc-question").textContent = starters[question % starters.length];
    $("soc-starters").innerHTML = starters.map((s) => `<li>${esc(s)}</li>`).join("");
    $("soc-principles").innerHTML = dPick("principles").map((p) => `<div><dt>${esc(p.title)}</dt><dd>${esc(p.summary)}</dd></div>`).join("");
    $("soc-ideas").innerHTML = dPick("first_date_ideas").map((i) => `<li><p class="so-area">${esc(i.area)}${i.free ? ` · ${esc(t("free"))}` : ""}</p><h4>${esc(i.title)}</h4><p>${esc(i.description)}</p><a href="${safe(i.source_url)}" ${OUT} aria-label="${esc(t("official_link").replace(" ↗", "") + ": " + i.title)}">${esc(t("official_link"))}</a></li>`).join("");
    $("soc-resources").innerHTML = dPick("resources").map((r) => `<li><a href="${safe(r.url)}" ${OUT}>${esc(r.name)} ↗</a><p>${esc(r.text)}</p></li>`).join("");
  }

  /* ---------- City and Kung Fu ---------- */
  const card = (tag, cls, side, title, text, foot, url, label) => `
      <article class="card">
        <div>
          <div class="card-meta"><span class="tag ${cls}">${esc(tag)}</span><span>${esc(side)}</span></div>
          <h3 style="margin-top:12px">${esc(title)}</h3>
          <p style="margin-top:8px">${esc(text)}</p>
        </div>
        <div class="card-foot"><span>${esc(foot)}</span><a href="${safe(url)}" ${OUT}>${esc(label)}</a></div>
      </article>`;
  function renderEvents() {
    const grid = $("cph-grid");
    if (!grid || state.events === null) return;
    if (state.events === false) { grid.innerHTML = failed(); return; }
    grid.innerHTML = state.events.filter((e) => cphCat === "all" || e.category === cphCat).slice(0, LIMIT)
      .map((e) => card(e.category, e.category === "culture" ? "cinnabar" : e.category === "dating" ? "jade" : "", e.date ? day(e.date) : e.area || e.city || t("evergreen"), e.title, e.summary, `${t("verified")} ${day(e.last_verified)}`, e.source_url, t("official_link"))).join("");
  }
  function renderKungFu() {
    const grid = $("kf-grid");
    if (!grid || state.kungfu === null) return;
    if (state.kungfu === false) { grid.innerHTML = failed(); return; }
    grid.innerHTML = state.kungfu.filter((i) => kfCat === "all" || i.category === kfCat).slice(0, LIMIT)
      .map((i) => card(i.category, i.category === "forms" ? "cinnabar" : i.category === "mindfulness" ? "jade" : "", i.era || day(i.last_verified), i.title, i.summary, i.evidence_level || t("verified"), i.source_url, t("source_link"))).join("");
  }

  /* ---------- Private journal and notes: only in this browser ---------- */
  function onDelete(list, key, redraw) {
    list.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
      writeStore(key, readStore(key).filter((x) => String(x.id) !== b.getAttribute("data-del")));
      redraw();
    }));
  }
  function renderJournal() {
    const logs = readStore(JOURNAL_KEY), week = logs.filter((l) => l.ts >= Date.now() - 7 * 864e5);
    const names = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(LOCALE[lang], { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 5 + i))));
    const done = new Set(week.map((l) => (new Date(l.ts).getDay() + 6) % 7));
    $("week-bar").innerHTML = names.map((n, i) => `<div class="day-cell ${done.has(i) ? "done" : ""}">${esc(n)}${done.has(i) ? " ✓" : ""}</div>`).join("");
    const list = $("journal-list");
    list.innerHTML = logs.length
      ? `<p class="hint" style="margin:0">${esc(t("j_week", { n: week.length }))}</p>` + logs.slice(0, 10).map((l) => `
        <div class="log-item"><div><strong translate="no">${esc(l.focus)}</strong><small>${esc(day(l.date))} · ${esc(l.minutes)} ${esc(t("min"))}</small></div><button class="log-del" type="button" data-del="${esc(l.id)}">${esc(t("j_del"))}</button></div>`).join("")
      : `<p class="hint" style="margin:0">${esc(t("j_empty"))}</p>`;
    onDelete(list, JOURNAL_KEY, renderJournal);
  }
  const TAGS = { Reflection: "n_tag_sel", Goal: "n_tag_goal", "Kung-Fu Study": "n_tag_study", "Weekly Review": "n_tag_rev" };
  function renderNotebook() {
    const notes = readStore(NOTES_KEY), list = $("note-list");
    list.innerHTML = notes.length
      ? notes.slice(0, 15).map((n) => `
        <div class="log-item"><div><span class="tag jade note-tag">${esc(t(TAGS[n.tag] || "n_tag_sel"))}</span><strong translate="no">${esc(n.title)}</strong><p class="note-body" translate="no">${esc(n.body)}</p><small>${esc(day(n.date))}</small></div><button class="log-del" type="button" data-del="${esc(n.id)}">${esc(t("j_del"))}</button></div>`).join("")
      : `<p class="hint" style="margin:0">${esc(t("n_empty"))}</p>`;
    onDelete(list, NOTES_KEY, renderNotebook);
  }

  /* ---------- Search on this page ---------- */
  function runSearch(q) {
    const out = $("sr-results"), query = String(q || "").trim();
    if (!query) { out.innerHTML = `<p class="hint">${esc(t("sr_hint"))}</p>`; return; }
    const tr = (s) => (window.L10N ? window.L10N.t(s || "") : s || ""); // data texts in the visitor's language
    const words = low(query).split(/\s+/).filter((w) => w.length >= 2);
    const item = (kind, title, desc, url, extra) => ({ kind, title: tr(title), desc: tr(desc), url, hay: low([title, desc, tr(title), tr(desc), extra].join(" ")) });
    const pool = [
      ...(state.projects || []).map((x) => item(t("kd_pr"), x.name, x.summary[lang] || x.summary.en, x.pages_url || x.url, `${x.purpose[lang]} ${x.language}`)),
      ...dPick("first_date_ideas").map((x) => item(t("kd_so"), x.title, x.description, x.source_url, x.area)),
      ...(state.events || []).map((x) => item(t("kd_ev"), x.title, x.summary, x.source_url, `${x.category} ${x.area || ""}`)),
      ...(state.kungfu || []).map((x) => item(t("kd_kf"), x.title, x.summary, x.source_url, `${x.category} ${(x.tags || []).join(" ")}`)),
      ...readStore(NOTES_KEY).map((x) => ({ kind: t("kd_no"), title: x.title, desc: x.body, url: "#notebook", own: true, hay: low(`${x.title} ${x.body}`) }))
    ];
    const hits = words.length ? pool.filter((p) => words.every((w) => p.hay.includes(w))).slice(0, 12) : [];
    out.innerHTML = hits.length
      ? `<ul class="sr-list">${hits.map((h) => `<li><span class="tag">${esc(h.kind)}</span><a href="${h.own ? esc(h.url) : safe(h.url)}" ${h.own ? 'translate="no"' : OUT}>${esc(h.title)}</a><p${h.own ? ' translate="no"' : ""}>${esc(h.desc)}</p></li>`).join("")}</ul>`
      : `<p class="hint">${esc(t("sr_empty", { q: query }))}</p>`;
  }

  function renderAll() {
    applyStaticI18n();
    renderProjects(); renderSocial(); renderEvents(); renderKungFu(); renderJournal(); renderNotebook();
    if ($("sr-input").value.trim()) runSearch($("sr-input").value);
  }

  function bind() {
    const mt = $("menu-toggle"), md = $("mobile-drawer");
    const menu = (open) => { md.classList.toggle("open", open); mt.setAttribute("aria-expanded", String(open)); };
    mt.addEventListener("click", () => menu(!md.classList.contains("open")));
    md.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => menu(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && md.classList.contains("open")) { menu(false); mt.focus(); } });

    const tabs = (attr, set) => document.querySelectorAll(`[${attr}]`).forEach((btn) => btn.addEventListener("click", () => {
      document.querySelectorAll(`[${attr}]`).forEach((x) => { x.classList.toggle("active", x === btn); x.setAttribute("aria-pressed", String(x === btn)); });
      set(btn.getAttribute(attr));
    }));
    tabs("data-pr-tab", (v) => { prCat = v; renderProjects(); });
    tabs("data-kf-tab", (v) => { kfCat = v; renderKungFu(); });
    tabs("data-cph-tab", (v) => { cphCat = v; renderEvents(); });
    $("obs-more").addEventListener("click", () => {
      allProjects = true; renderProjects();
      const next = $("obs-grid").children[5]; if (next) next.querySelector("a").focus({ preventScroll: true });
    });
    $("soc-next").addEventListener("click", () => {
      const n = dPick("conversation_starters").length; if (!n) return;
      question = (question + 1) % n; renderSocial();
    });

    $("journal-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const focus = $("j-focus").value.trim(), minutes = parseInt($("j-minutes").value, 10) || 30;
      if (!focus) return;
      writeStore(JOURNAL_KEY, [{ id: String(Date.now()), ts: Date.now(), date: today(), focus, minutes }, ...readStore(JOURNAL_KEY)]);
      e.target.reset(); renderJournal();
    });
    $("note-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = $("n-title").value.trim(), body = $("n-body").value.trim();
      if (!title || !body) return;
      writeStore(NOTES_KEY, [{ id: String(Date.now()), date: today(), title, tag: $("n-tag").value, body }, ...readStore(NOTES_KEY)]);
      e.target.reset(); renderNotebook();
    });
    $("n-export").addEventListener("click", () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(readStore(NOTES_KEY), null, 2)], { type: "application/json" }));
      const a = document.createElement("a"); a.href = url; a.download = "sefkan-notes.json"; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    $("sr-form").addEventListener("submit", (e) => { e.preventDefault(); runSearch($("sr-input").value); });
    $("sr-input").addEventListener("input", (e) => runSearch(e.target.value));

    // The language buttons themselves are handled by js/l10n.js; this page follows <html lang>.
    new MutationObserver(() => {
      const l = document.documentElement.lang;
      if (l !== lang && SUPPORTED.includes(l)) { lang = l; renderAll(); }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  function load(name) {
    const signal = window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined;
    return fetch(`./data/${name}.json`, { cache: "no-cache", signal }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
  }

  function init() {
    bind(); renderAll();
    // Each list draws as soon as its own file is here, and one failure never empties the others.
    const get = (key, file, pick, draw) => load(file).then((d) => { state[key] = pick(d); if (!state[key]) throw new Error(file); }).catch(() => { state[key] = false; }).then(draw);
    get("projects", "projects", (d) => d.featured, renderProjects);
    get("dating", "dating_intelligence", (d) => d.conversation_starters && d, renderSocial);
    get("events", "events", (d) => d.events && d.events.filter((e) => e.evergreen || !e.date || String(e.end_date || e.date).slice(0, 10) >= today()), renderEvents);
    get("kungfu", "kungfu", (d) => d.items, renderKungFu);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
