import type { BuilderConfig } from "./types";

export const GAME_BUILDER_CONFIG: BuilderConfig = {
  type: "game_gdd",
  codeTag: "+ CAD_DRAFT // GAME_GDD.01",
  name: "Game GDD Builder",
  shortName: "Game GDD",
  tagline: "2D & Casual Game Design Document",
  description:
    "Susun GDD siap eksekusi AI coding agent lengkap dengan core gameplay loop, katalog aset sprite/UI, desain audio, dan ekonomi game.",
  ctaLabel: "Mulai Game GDD Sekarang →",
  accent: "blue",
  icon: "Gamepad2",
  steps: [
    {
      id: "genre",
      label: "Kategori",
      title: "Pilih Kategori Game",
      subtitle:
        "Genre 2D dan kasual yang dioptimalkan untuk AI vibe-coding dan iterasi cepat.",
      type: "card-single",
      options: [
        {
          id: "puzzle",
          title: "Puzzle",
          description:
            "Mekanik logika berbasis grid, kombinasi, atau pencocokan pola.",
          examples: "Contoh: 2048, Sudoku, Match-3, Wordle",
          group: "TIER 1 — SEPENUHNYA DIDUKUNG",
          icon: "Grid",
          badge: "Populer",
        },
        {
          id: "card_board",
          title: "Kartu & Papan",
          description:
            "Permainan giliran dengan aturan dek, papan, atau strategi taktis.",
          examples: "Contoh: Solitaire, UNO, Chess",
          group: "TIER 1 — SEPENUHNYA DIDUKUNG",
          icon: "Layers",
        },
        {
          id: "idle_clicker",
          title: "Idle / Clicker",
          description:
            "Progresi angka eksponensial, upgrade otomatis, dan prestige loop.",
          examples: "Contoh: Cookie Clicker, Idle Miner",
          group: "TIER 1 — SEPENUHNYA DIDUKUNG",
          icon: "MousePointerClick",
        },
        {
          id: "visual_novel",
          title: "Novel Visual",
          description:
            "Narasi bercabang, dialog karakter, pilihan moral, dan banyak ending.",
          examples: "Contoh: Choices, Lifeline",
          group: "TIER 1 — SEPENUHNYA DIDUKUNG",
          icon: "BookOpen",
        },
        {
          id: "quiz_trivia",
          title: "Kuis & Trivia",
          description:
            "Pertanyaan cepat, timer, streak bonus, dan kategori pengetahuan.",
          examples: "Contoh: Kahoot, QuizUp",
          group: "TIER 1 — SEPENUHNYA DIDUKUNG",
          icon: "HelpCircle",
        },
        {
          id: "word_game",
          title: "Permainan Kata",
          description:
            "Susun huruf, teka-teki silang, atau kamus kata interaktif.",
          examples: "Contoh: Scrabble, Crossword",
          group: "TIER 1 — SEPENUHNYA DIDUKUNG",
          icon: "Type",
        },
        {
          id: "hyper_casual",
          title: "Hyper-Casual",
          description:
            "Kontrol satu sentuhan, sesi singkat, dan skor tertinggi adiktif.",
          examples: "Contoh: Flappy Bird, Stack",
          group: "TIER 1 — SEPENUHNYA DIDUKUNG",
          icon: "Zap",
        },
        {
          id: "edu_kids",
          title: "Edukasi / Anak",
          description:
            "Pembelajaran interaktif yang aman, visual cerah, dan umpan balik positif.",
          examples: "Contoh: Math games, Typing",
          group: "TIER 1 — SEPENUHNYA DIDUKUNG",
          icon: "GraduationCap",
        },
        {
          id: "text_adventure",
          title: "Petualangan Teks",
          description:
            "Eksplorasi berbasis teks, inventori, dan status RPG ringan.",
          examples: "Contoh: Zork-like, Interactive Fiction",
          group: "TIER 1 — SEPENUHNYA DIDUKUNG",
          icon: "Terminal",
        },
        {
          id: "arcade_2d",
          title: "Arcade 2D Kasual",
          description:
            "Aksi refleks cepat dengan wave musuh, power-up, dan skor kombo.",
          examples: "Contoh: Space Shooter, Breakout, Snake",
          group: "TIER 1 — SEPENUHNYA DIDUKUNG",
          icon: "Gamepad2",
        },
      ],
    },
    {
      id: "reference",
      label: "Referensi",
      title: "Referensi & Konsep Inti Game",
      subtitle:
        "Analisis link referensi game (opsional) dan jelaskan twist mekanik uniknya.",
      type: "reference-input",
      referenceConfig: {
        urlLabel: "Link Game Referensi / itch.io / Play Store (Opsional)",
        urlPlaceholder: "https://itch.io/...",
        nameLabel: "Judul Game",
        namePlaceholder: "Contoh: Neon Merge 2048 / Cozy Deck",
        ideaLabel: "Konsep Inti & Twist Mekanik",
        ideaPlaceholder:
          "Jelaskan core loop, apa yang membuat game ini seru, kondisi menang/kalah, dan twist uniknya...",
      },
    },
    {
      id: "platform",
      label: "Platform",
      title: "Platform Target Game",
      subtitle: "Di mana pemain akan memainkan game ini?",
      type: "card-single",
      options: [
        {
          id: "web_html5",
          title: "Web Browser (HTML5)",
          description:
            "Langsung main di browser desktop & mobile tanpa instalasi.",
          icon: "Globe",
          badge: "Populer",
        },
        {
          id: "mobile",
          title: "Mobile (Android / iOS)",
          description:
            "Orientasi portrait/landscape dengan kontrol sentuh native.",
          icon: "Smartphone",
        },
        {
          id: "desktop",
          title: "Desktop (PC / Web Export)",
          description:
            "Kontrol keyboard/mouse presisi untuk itch.io atau Steam.",
          icon: "Monitor",
        },
        {
          id: "cross_platform",
          title: "Cross-Platform",
          description:
            "Input adaptif sentuh + keyboard untuk Web, Mobile, dan Desktop.",
          icon: "Layers",
        },
      ],
    },
    {
      id: "framework",
      label: "Framework",
      title: "Game Engine / Framework",
      subtitle:
        "Pilih engine yang paling cocok dengan genre dan target platform.",
      type: "card-single",
      aiRecommend: true,
      options: [
        {
          id: "godot_4",
          title: "Godot 4 (GDScript)",
          description:
            "Engine 2D ringan dan open-source dengan scene tree yang sangat ramah AI agent.",
          icon: "Box",
          badge: "Populer",
        },
        {
          id: "phaser_ts",
          title: "Phaser.js / HTML5 Canvas (TypeScript)",
          description:
            "Framework 2D web tercepat untuk game arcade, puzzle, dan hyper-casual.",
          icon: "Code",
        },
        {
          id: "react_canvas",
          title: "React / Next.js Canvas (Lightweight 2D)",
          description:
            "Ideal untuk puzzle, kuis, kartu, idle clicker, dan novel visual berbasis UI.",
          icon: "Layout",
        },
        {
          id: "unity_2d",
          title: "Unity 2D (C#)",
          description:
            "Ekosistem matang dengan dukungan store SDK, IAP, dan multi-platform.",
          icon: "Cpu",
        },
      ],
    },
    {
      id: "artStyle",
      label: "Art Style",
      title: "Gaya Visual & Art Direction",
      subtitle: "Menentukan daftar aset sprite, palet warna, dan UI game.",
      type: "card-single",
      options: [
        {
          id: "pixel_art",
          title: "Pixel Art Retro",
          description:
            "Sprite 16x16 / 32x32 tajam dengan palet terbatas dan animasi frame klasik.",
          icon: "Grid",
        },
        {
          id: "flat_vector",
          title: "Flat Vector Minimalis",
          description:
            "Bentuk geometris bersih, warna solid kontras tinggi, mudah di-render SVG/Canvas.",
          icon: "Shapes",
          badge: "Populer",
        },
        {
          id: "cozy_handdrawn",
          title: "Hand-Drawn / Cozy Indie",
          description:
            "Garis organik hangat, tekstur kertas lembut, dan suasana santai.",
          icon: "Brush",
        },
        {
          id: "neon_cyber",
          title: "Neon Cyber / Geometric",
          description:
            "Latar gelap dengan garis vector bercahaya dan efek partikel tajam.",
          icon: "Sparkles",
        },
        {
          id: "anime_vn",
          title: "Anime / Novel Visual 2D",
          description:
            "Potret karakter ekspresif, background berlapis, dan UI dialog elegan.",
          icon: "Image",
        },
      ],
    },
    {
      id: "connectivity",
      label: "Konektivitas",
      title: "Mode Konektivitas & Save State",
      subtitle: "Apakah game membutuhkan server atau cukup penyimpanan lokal?",
      type: "card-single",
      options: [
        {
          id: "full_offline",
          title: "Full Offline (Local Save)",
          description:
            "Semua progres tersimpan di localStorage/file lokal tanpa backend.",
          icon: "HardDrive",
          badge: "Populer",
        },
        {
          id: "offline_leaderboard",
          title: "Offline + Online Leaderboard",
          description:
            "Gameplay offline dengan sinkronisasi skor tertinggi global.",
          icon: "Trophy",
        },
        {
          id: "async_multiplayer",
          title: "Turn-Based / Async Multiplayer",
          description:
            "Pemain bergantian mengirim langkah melalui API/database.",
          icon: "Users",
        },
        {
          id: "realtime_multiplayer",
          title: "Real-time Multiplayer",
          description:
            "Sinkronisasi state langsung via WebSocket / room matchmaking.",
          icon: "Wifi",
        },
      ],
    },
    {
      id: "pricing",
      label: "Harga",
      title: "Model Harga Game",
      subtitle: "Bagaimana pemain mendapatkan akses ke game ini?",
      type: "card-single",
      options: [
        {
          id: "free_to_play",
          title: "Free-to-Play",
          description:
            "Gratis dimainkan semua orang; monetisasi opsional di dalam game.",
          icon: "Gift",
          badge: "Populer",
        },
        {
          id: "premium_once",
          title: "Premium Sekali Beli",
          description:
            "Bayar sekali untuk seluruh konten tanpa iklan atau paywall.",
          icon: "CreditCard",
        },
        {
          id: "demo_unlock",
          title: "Demo Gratis + Full Unlock",
          description:
            "Level awal gratis lalu beli satu kali untuk membuka mode penuh.",
          icon: "Unlock",
        },
      ],
    },
    {
      id: "monetization",
      label: "Monetisasi",
      title: "Mekanisme Monetisasi Game",
      subtitle: "Pilih satu atau beberapa sumber pendapatan game.",
      type: "card-multi",
      aiRecommend: true,
      options: [
        {
          id: "rewarded_ads",
          title: "Rewarded Video Ads",
          description:
            "Tonton iklan opsional untuk nyawa tambahan, hint, atau bonus koin.",
          icon: "PlayCircle",
        },
        {
          id: "cosmetic_iap",
          title: "Cosmetic / Skin IAP",
          description:
            "Tema papan, skin karakter, atau efek visual tanpa pay-to-win.",
          icon: "Palette",
        },
        {
          id: "remove_ads",
          title: "Remove Ads IAP",
          description:
            "Pembelian satu kali untuk menghapus semua iklan selamanya.",
          icon: "ShieldCheck",
        },
        {
          id: "gacha_pass",
          title: "Gacha / Battle Pass",
          description:
            "Sistem koleksi musiman dan reward progresi harian.",
          icon: "Crown",
        },
        {
          id: "none",
          title: "Tanpa Monetisasi (Portfolio/Jam)",
          description:
            "Fokus penuh pada gameplay murni untuk game jam atau portofolio.",
          icon: "Sparkles",
        },
      ],
    },
    {
      id: "mode_bahasa",
      label: "Mode & Bahasa",
      title: "Mode Agent & Bahasa Output",
      subtitle:
        "Pilih tingkat kedalaman GDD dan bahasa penulisan dokumen.",
      type: "dual-select",
      options: [
        {
          id: "Lite GDD",
          title: "Lite (Game Jam / Prototype)",
          description:
            "Ringkas, fokus pada core loop dan mekanik minimum yang bisa langsung dimainkan.",
          icon: "Zap",
        },
        {
          id: "Standard Production GDD",
          title: "Standard (Production GDD)",
          description:
            "Lengkap dengan katalog aset, audio cues, progression, dan task sprint.",
          icon: "CheckCircle",
          badge: "Populer",
        },
        {
          id: "Deep GDD Spec",
          title: "Deep GDD (Full Balancing & Polish)",
          description:
            "Detail formula angka, state machine, juice/feedback, dan sprint granular.",
          icon: "Layers",
        },
      ],
      secondarySection: {
        id: "language",
        title: "Bahasa Dokumen",
        subtitle: "Bahasa isi GDD yang dihasilkan",
        options: [
          {
            id: "Bahasa Indonesia",
            title: "Bahasa Indonesia",
            description: "Seluruh GDD ditulis dalam Bahasa Indonesia.",
            icon: "Globe",
            badge: "Default",
          },
          {
            id: "English",
            title: "English",
            description: "Entire GDD written in technical English.",
            icon: "Globe",
          },
        ],
      },
    },
    {
      id: "review",
      label: "Review",
      title: "Tinjau Konfigurasi Game GDD",
      subtitle:
        "Pastikan genre, engine, dan cakupan GDD sudah sesuai sebelum generate.",
      type: "review",
    },
  ],
};
