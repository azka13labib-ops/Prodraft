import type { BuilderConfig } from "./types";

export const APP_BUILDER_CONFIG: BuilderConfig = {
  type: "app_prd",
  codeTag: "+ CAD_DRAFT // APP_PRD.01",
  name: "Mobile App PRD Builder",
  shortName: "App PRD",
  tagline: "Android, iOS & Cross-Platform Mobile Spec",
  description:
    "Rancang spesifikasi aplikasi mobile lengkap dengan arsitektur offline-first, skema data, monetisasi IAP/Ads, dan kepatuhan GDPR.",
  ctaLabel: "Mulai App PRD Sekarang →",
  accent: "indigo",
  icon: "Smartphone",
  steps: [
    {
      id: "platform",
      label: "Platform",
      title: "Pilih Platform Target & Cara Memulai",
      subtitle:
        "Tentukan sistem operasi target serta apakah ingin menganalisis aplikasi referensi atau mulai dari nol.",
      type: "hybrid-start",
      options: [
        {
          id: "android",
          title: "Android",
          description:
            "Fokus ekosistem Google Play, Material Design, dan perangkat Android.",
          icon: "Smartphone",
        },
        {
          id: "ios",
          title: "iOS",
          description:
            "Fokus App Store, Apple HIG, FaceID/Keychain, dan ekosistem iPhone/iPad.",
          icon: "Smartphone",
        },
        {
          id: "cross_platform",
          title: "Keduanya (Flutter & React Native)",
          description:
            "Satu codebase untuk rilis simultan di Google Play dan Apple App Store.",
          icon: "Layers",
          badge: "Populer",
        },
      ],
      secondarySection: {
        id: "startMode",
        title: "Cara Memulai",
        subtitle: "Pilih metode input konsep awal",
        options: [
          {
            id: "reference_link",
            title: "Clone / Referensi Link",
            description:
              "Tempel link Play Store, App Store, atau website untuk dianalisis AI secara otomatis.",
            icon: "Link",
            badge: "Populer",
          },
          {
            id: "manual_idea",
            title: "Manual dari Ide Sendiri",
            description:
              "Tulis nama proyek, masalah utama, dan fitur inti langsung dari idemu.",
            icon: "PenLine",
            badge: "Fleksibel",
          },
        ],
      },
    },
    {
      id: "reference",
      label: "Referensi App",
      title: "Referensi & Konsep Aplikasi",
      subtitle:
        "Analisis link referensi (opsional) lalu lengkapi nama dan deskripsi inti aplikasimu.",
      type: "reference-input",
      referenceConfig: {
        urlLabel: "Link Play Store / App Store / Website (Opsional)",
        urlPlaceholder:
          "https://play.google.com/store/apps/details?id=com.example.app",
        nameLabel: "Nama Aplikasi",
        namePlaceholder: "Contoh: CatatUang AI / HabitFlow",
        ideaLabel: "Konsep Inti & Masalah yang Diselesaikan",
        ideaPlaceholder:
          "Jelaskan target pengguna, masalah utama, dan alur inti aplikasi mobile yang ingin dibangun...",
      },
    },
    {
      id: "uiStyle",
      label: "UI Ref",
      title: "Gaya Antarmuka (UI Reference)",
      subtitle:
        "Pilih arah visual utama dan tambahkan catatan gaya khusus jika diperlukan.",
      type: "card-single",
      allowCustomNotes: true,
      customNotesPlaceholder:
        "Catatan UI tambahan (opsional): misal pakai bottom navigation 4 tab, dark mode default, warna aksen emerald...",
      options: [
        {
          id: "minimal_clean",
          title: "Minimalis Clean",
          description:
            "Tipografi tajam, whitespace lega, fokus pada produktivitas dan kejelasan.",
          examples: "Contoh: Notion, Linear, Things 3",
          icon: "Layout",
        },
        {
          id: "modern_glass_dark",
          title: "Modern Glass / Dark",
          description:
            "Permukaan gelap kontras tinggi dengan aksen halus dan card modern.",
          examples: "Contoh: Revolut Dark, Arc Search, Raycast",
          icon: "Moon",
          badge: "Populer",
        },
        {
          id: "playful_consumer",
          title: "Playful Consumer",
          description:
            "Warna ekspresif, ilustrasi ramah, micro-interaction, dan gamifikasi ringan.",
          examples: "Contoh: Duolingo, Finch, Headspace",
          icon: "Smile",
        },
        {
          id: "superapp_dense",
          title: "Super-App Dense",
          description:
            "Kepadatan informasi tinggi dengan grid shortcut layanan dan promo.",
          examples: "Contoh: Gojek, Grab, Tokopedia",
          icon: "Grid",
        },
      ],
    },
    {
      id: "techStack",
      label: "Tech Stack",
      title: "Arsitektur & Tech Stack Mobile",
      subtitle:
        "Pilih stack frontend mobile dan backend yang paling sesuai untuk agen coding.",
      type: "card-single",
      aiRecommend: true,
      options: [
        {
          id: "flutter_supabase",
          title: "Flutter + Supabase",
          description:
            "Performa native 60fps dengan Postgres, Auth, Storage, dan Realtime siap pakai.",
          icon: "Zap",
          badge: "Populer",
        },
        {
          id: "rn_expo_supabase",
          title: "React Native (Expo) + Supabase",
          description:
            "Ekosistem TypeScript/React dengan Expo Router, EAS Build, dan Supabase.",
          icon: "Code",
        },
        {
          id: "native_firebase",
          title: "Native Kotlin/Swift + Firebase",
          description:
            "Akses penuh API perangkat keras native dengan Firestore dan FCM.",
          icon: "Cpu",
        },
        {
          id: "flutter_custom_api",
          title: "Flutter + Custom Go/Node API",
          description:
            "Kontrol backend penuh untuk logika bisnis kompleks dan skala tinggi.",
          icon: "Server",
        },
      ],
    },
    {
      id: "pricing",
      label: "Harga",
      title: "Model Harga Aplikasi",
      subtitle: "Tentukan bagaimana pengguna mengakses aplikasi di store.",
      type: "card-single",
      options: [
        {
          id: "free",
          title: "Gratis Penuh",
          description:
            "Tanpa paywall; cocok untuk adopsi cepat, utilitas publik, atau pendanaan lain.",
          icon: "Gift",
        },
        {
          id: "freemium",
          title: "Freemium",
          description:
            "Fitur inti gratis dengan upgrade Pro/Premium untuk fitur lanjutan.",
          icon: "Sparkles",
          badge: "Populer",
        },
        {
          id: "paid_once",
          title: "Berbayar Sekali Beli",
          description:
            "Pengguna membayar di awal saat mengunduh atau membuka kunci penuh.",
          icon: "CreditCard",
        },
        {
          id: "subscription",
          title: "Subscription / Berlangganan",
          description:
            "Pendapatan berulang bulanan atau tahunan dengan masa uji coba gratis.",
          icon: "Repeat",
        },
      ],
    },
    {
      id: "monetization",
      label: "Monetisasi",
      title: "Strategi Monetisasi",
      subtitle: "Pilih satu atau beberapa mekanisme pendapatan aplikasi.",
      type: "card-multi",
      aiRecommend: true,
      options: [
        {
          id: "iap",
          title: "In-App Purchase (IAP)",
          description:
            "Pembelian item, paket kredit, atau unlock fitur permanen via StoreKit/Billing.",
          icon: "ShoppingBag",
        },
        {
          id: "subscription_tier",
          title: "Subscription Tier",
          description:
            "Paket langganan bertingkat (misal Pro & Team) via RevenueCat.",
          icon: "Crown",
        },
        {
          id: "admob",
          title: "AdMob / Rewarded Ads",
          description:
            "Banner, interstitial, atau rewarded video ads untuk pengguna gratis.",
          icon: "PlayCircle",
        },
        {
          id: "affiliate_tx",
          title: "Affiliate / Transaksi",
          description:
            "Komisi transaksi, marketplace fee, atau tautan afiliasi produk.",
          icon: "Percent",
        },
        {
          id: "none",
          title: "Tanpa Monetisasi (Internal/MVP)",
          description:
            "Fokus validasi produk atau aplikasi internal tanpa alur pembayaran.",
          icon: "ShieldOff",
        },
      ],
    },
    {
      id: "gdpr",
      label: "GDPR",
      title: "Kepatuhan Privasi & GDPR",
      subtitle:
        "Tentukan level kontrol privasi, ekspor data, dan penghapusan akun.",
      type: "card-single",
      options: [
        {
          id: "standard_global",
          title: "Standar Global",
          description:
            "GDPR dasar, Privacy Policy, consent tracking, dan fitur Delete Account.",
          icon: "ShieldCheck",
          badge: "Populer",
        },
        {
          id: "strict_compliance",
          title: "Ketat (Enkripsi + Audit Log)",
          description:
            "Enkripsi data sensitif, audit log akses, dan Consent Manager granular.",
          icon: "Lock",
        },
        {
          id: "minimal_local",
          title: "Minimal (MVP Lokal)",
          description:
            "Data disimpan lokal di perangkat tanpa pengumpulan PII sensitif.",
          icon: "HardDrive",
        },
      ],
    },
    {
      id: "agentMode",
      label: "Mode & Tier",
      title: "Mode & Kedalaman Spec Agent",
      subtitle:
        "Atur seberapa detail spesifikasi teknis yang dihasilkan untuk AI coding agent.",
      type: "card-single",
      options: [
        {
          id: "Lite (Cepat & Ringkas)",
          title: "Lite (Cepat & Ringkas)",
          description:
            "Fokus MVP ramping untuk prototyping cepat dalam 1–2 sprint.",
          icon: "Zap",
        },
        {
          id: "Standard (Production-Ready Spec)",
          title: "Standard (Production-Ready)",
          description:
            "Spesifikasi seimbang siap produksi dengan skema data dan acceptance criteria jelas.",
          icon: "CheckCircle",
          badge: "Populer",
        },
        {
          id: "Deep Agent Spec",
          title: "Deep Agent Spec",
          description:
            "Detail arsitektur penuh, offline sync, edge cases, dan sprint task granular.",
          icon: "Layers",
        },
      ],
    },
    {
      id: "language",
      label: "Bahasa",
      title: "Bahasa Output Dokumen",
      subtitle: "Pilih bahasa penulisan dokumen PRD yang akan di-generate.",
      type: "card-single",
      options: [
        {
          id: "Bahasa Indonesia",
          title: "Bahasa Indonesia",
          description:
            "Seluruh spesifikasi, user story, dan task sprint ditulis dalam Bahasa Indonesia teknis.",
          icon: "Globe",
          badge: "Default",
        },
        {
          id: "English",
          title: "English",
          description:
            "All specifications, user stories, and agent sprints written in crisp technical English.",
          icon: "Globe",
        },
      ],
    },
    {
      id: "review",
      label: "Review",
      title: "Tinjau Konfigurasi App PRD",
      subtitle:
        "Periksa kembali seluruh keputusan arsitektur sebelum generate blueprint.",
      type: "review",
    },
  ],
};
