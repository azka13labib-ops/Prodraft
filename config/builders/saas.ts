import type { BuilderConfig } from "./types";

export const SAAS_BUILDER_CONFIG: BuilderConfig = {
  type: "saas_prd",
  codeTag: "+ CAD_DRAFT // SAAS_PRD.01",
  name: "Web App / SaaS PRD Builder",
  shortName: "SaaS PRD",
  tagline: "Multi-Tenant SaaS, RBAC & Billing Architecture",
  description:
    "Arsitektur SaaS full-stack dengan isolasi multi-tenant, matriks RBAC, webhook billing, serta spesifikasi endpoint API & analitik.",
  ctaLabel: "Mulai SaaS PRD Sekarang →",
  accent: "cyan",
  icon: "Layers",
  steps: [
    {
      id: "saasType",
      label: "Tipe SaaS",
      title: "Pilih Tipe Platform SaaS",
      subtitle:
        "Menentukan pola alur kerja, struktur organisasi, dan kebutuhan dashboard.",
      type: "card-single",
      options: [
        {
          id: "b2b_saas",
          title: "Platform B2B SaaS",
          description:
            "Workspace tim, kolaborasi multi-user, role akses, dan langganan perusahaan.",
          examples: "Contoh: Linear, Slack, PostHog, Vercel",
          icon: "Building2",
          badge: "Populer",
        },
        {
          id: "b2c_subscription",
          title: "Aplikasi B2C Berlangganan",
          description:
            "Akun personal dengan fitur premium berbasis langganan bulanan/tahunan.",
          examples: "Contoh: Spotify Web, Duolingo Web, Canva",
          icon: "User",
        },
        {
          id: "analytics_bi",
          title: "Dashboard Analitik & BI",
          description:
            "Ingesti event, agregasi metrik real-time, filter, dan visualisasi grafik.",
          examples: "Contoh: Mixpanel, Datadog, Grafana",
          icon: "BarChart3",
        },
        {
          id: "marketplace",
          title: "Marketplace & Platform Dua Sisi",
          description:
            "Menghubungkan penyedia dan pembeli dengan escrow, komisi, dan ulasan.",
          examples: "Contoh: Upwork, Airbnb, Gumroad",
          icon: "Store",
        },
        {
          id: "internal_crm_erp",
          title: "Internal Tool / CRM / ERP",
          description:
            "Otomasi operasional internal, manajemen pipeline, dan audit log ketat.",
          examples: "Contoh: Retool App, HubSpot Internal",
          icon: "Briefcase",
        },
        {
          id: "community_portal",
          title: "Portal Komunitas & Jejaring",
          description:
            "Forum diskusi, profil anggota, moderasi, dan konten eksklusif berbayar.",
          examples: "Contoh: Circle.so, Discord Web",
          icon: "Users",
        },
      ],
    },
    {
      id: "reference",
      label: "Referensi",
      title: "Referensi Kompetitor & Ide Produk",
      subtitle:
        "Analisis link produk referensi (opsional) dan jelaskan masalah inti yang diselesaikan SaaS-mu.",
      type: "reference-input",
      referenceConfig: {
        urlLabel: "URL Kompetitor / Inspirasi SaaS (Opsional)",
        urlPlaceholder: "https://linear.app",
        nameLabel: "Nama Produk SaaS",
        namePlaceholder: "Contoh: MetricPulse / InvoiceFlow",
        ideaLabel: "Ide Produk, Target Pelanggan & Masalah Utama",
        ideaPlaceholder:
          "Jelaskan workflow utama pengguna, pain point yang diselesaikan, dan fitur pembeda SaaS-mu...",
      },
    },
    {
      id: "tenancy",
      label: "Tenancy",
      title: "Model Isolasi Data (Tenancy)",
      subtitle:
        "Keputusan paling krusial untuk keamanan data antar pelanggan/organisasi.",
      type: "card-single",
      aiRecommend: true,
      options: [
        {
          id: "single_tenant",
          title: "Single-Tenant (Personal / 1 Org)",
          description:
            "Setiap akun atau deployment berdiri sendiri tanpa workspace bersama.",
          icon: "User",
        },
        {
          id: "multi_tenant_rls",
          title: "Multi-Tenant Shared DB (org_id + RLS)",
          description:
            "Satu database dengan isolasi ketat berbasis org_id dan Row-Level Security.",
          icon: "Database",
          badge: "Populer",
        },
        {
          id: "multi_tenant_subdomain",
          title: "Multi-Tenant Workspace + Custom Subdomain",
          description:
            "Isolasi workspace lengkap dengan routing subdomain (acme.app.com).",
          icon: "Globe",
        },
      ],
    },
    {
      id: "techStack",
      label: "Tech Stack",
      title: "Stack Full-Stack SaaS",
      subtitle:
        "Pilih kombinasi frontend, ORM/API, dan database yang paling sesuai.",
      type: "card-single",
      aiRecommend: true,
      options: [
        {
          id: "nextjs_supabase",
          title: "Next.js Full-Stack + Supabase (PostgreSQL)",
          description:
            "Cepat dibangun dengan Postgres RLS, Auth, Storage, dan Edge Functions.",
          icon: "Zap",
          badge: "Populer",
        },
        {
          id: "nextjs_drizzle_pg",
          title: "Next.js + Prisma/Drizzle + PostgreSQL",
          description:
            "Type-safe end-to-end dengan migrasi skema eksplisit dan kontrol penuh.",
          icon: "Code",
        },
        {
          id: "nextjs_go_pg",
          title: "Next.js + Go (Fiber) + PostgreSQL",
          description:
            "Backend concurrency tinggi terpisah untuk beban API/worker berat.",
          icon: "Server",
        },
        {
          id: "laravel_mysql",
          title: "Laravel + Inertia/Next.js + MySQL",
          description:
            "Ekosistem batteries-included dengan queue, scheduler, dan Cashier.",
          icon: "Layers",
        },
      ],
    },
    {
      id: "auth",
      label: "Autentikasi",
      title: "Autentikasi & Kontrol Akses",
      subtitle: "Pilih metode login dan manajemen hak akses yang dibutuhkan.",
      type: "card-multi",
      aiRecommend: true,
      options: [
        {
          id: "email_magic_link",
          title: "Email/Password + Magic Link",
          description: "Autentikasi standar dengan verifikasi email dan reset password.",
          icon: "Mail",
        },
        {
          id: "oauth",
          title: "OAuth (Google / GitHub)",
          description: "Login sekali klik untuk mempercepat onboarding pengguna.",
          icon: "KeyRound",
        },
        {
          id: "rbac",
          title: "Role-Based Access Control (RBAC)",
          description: "Pemisahan izin Owner, Admin, Member, dan Viewer.",
          icon: "ShieldCheck",
        },
        {
          id: "team_invites",
          title: "Team Invitations & Org Switching",
          description:
            "Undang anggota via email dan berpindah antar workspace organisasi.",
          icon: "Users",
        },
        {
          id: "sso_saml",
          title: "SSO / SAML (Enterprise)",
          description: "Integrasi Okta / Azure AD untuk pelanggan korporat.",
          icon: "Building2",
        },
      ],
    },
    {
      id: "billing",
      label: "Billing",
      title: "Sistem Billing & Pembayaran",
      subtitle: "Pilih penyedia pembayaran dan model penagihan SaaS.",
      type: "card-single",
      aiRecommend: true,
      options: [
        {
          id: "stripe",
          title: "Stripe Subscriptions + Customer Portal",
          description:
            "Standar global dengan webhook lifecycle, invoice, dan self-serve portal.",
          icon: "CreditCard",
          badge: "Populer",
        },
        {
          id: "midtrans_xendit",
          title: "Midtrans / Xendit (Lokal Indonesia)",
          description:
            "Dukungan QRIS, Virtual Account, GoPay/OVO, dan kartu kredit lokal.",
          icon: "Wallet",
        },
        {
          id: "usage_credits",
          title: "Usage-Based / Credit System",
          description:
            "Penagihan berbasis pemakaian kuota API, token AI, atau jumlah seat.",
          icon: "Gauge",
        },
        {
          id: "none",
          title: "Tanpa Billing (Internal / Gratis)",
          description:
            "Fokus MVP fungsional atau internal tool tanpa modul pembayaran.",
          icon: "ShieldOff",
        },
      ],
    },
    {
      id: "uiDesign",
      label: "Desain UI",
      title: "Gaya Dashboard & Workspace UI",
      subtitle: "Pilih pola tata letak utama antarmuka aplikasi SaaS.",
      type: "card-single",
      options: [
        {
          id: "dark_technical",
          title: "Dark Technical Dashboard",
          description:
            "Sidebar ramping, command palette (Cmd+K), dan kontras zinc-950.",
          examples: "Contoh: Linear, Vercel",
          icon: "Terminal",
          badge: "Populer",
        },
        {
          id: "clean_enterprise_light",
          title: "Clean Enterprise Light",
          description:
            "Tampilan terang bersih dengan tabel data rapi dan hirarki jelas.",
          examples: "Contoh: Stripe Dashboard",
          icon: "Layout",
        },
        {
          id: "data_dense_analytics",
          title: "Data-Dense Analytics",
          description:
            "Panel grafik multi-kolom, filter waktu global, dan kepadatan metrik tinggi.",
          examples: "Contoh: Grafana, PostHog",
          icon: "BarChart3",
        },
        {
          id: "modular_workspace",
          title: "Modular Card Workspace",
          description:
            "Kanvas fleksibel berbasis blok, dokumen, dan tampilan board/list.",
          examples: "Contoh: Notion, Trello",
          icon: "LayoutGrid",
        },
      ],
    },
    {
      id: "agentMode",
      label: "Mode Agent",
      title: "Mode & Kedalaman Spec Agent",
      subtitle: "Tentukan tingkat detail arsitektur SaaS yang dihasilkan.",
      type: "card-single",
      options: [
        {
          id: "Lite MVP",
          title: "Lite MVP",
          description:
            "Ramping dan cepat untuk validasi fitur inti dalam 1–2 minggu.",
          icon: "Zap",
        },
        {
          id: "Standard Production SaaS",
          title: "Standard Production SaaS",
          description:
            "Skema DB multi-tenant, RBAC, webhook billing, dan sprint siap produksi.",
          icon: "CheckCircle",
          badge: "Populer",
        },
        {
          id: "Deep Enterprise Architecture",
          title: "Deep Enterprise Architecture",
          description:
            "Detail penuh RLS policy, idempotency webhook, rate limiting, dan audit trail.",
          icon: "Layers",
        },
      ],
    },
    {
      id: "language",
      label: "Bahasa",
      title: "Bahasa Output Dokumen",
      subtitle: "Pilih bahasa penulisan spesifikasi SaaS PRD.",
      type: "card-single",
      options: [
        {
          id: "Bahasa Indonesia",
          title: "Bahasa Indonesia",
          description:
            "Seluruh spesifikasi arsitektur dan task sprint ditulis dalam Bahasa Indonesia.",
          icon: "Globe",
          badge: "Default",
        },
        {
          id: "English",
          title: "English",
          description:
            "All architecture specs and agent sprints written in technical English.",
          icon: "Globe",
        },
      ],
    },
    {
      id: "review",
      label: "Review",
      title: "Tinjau Konfigurasi SaaS PRD",
      subtitle:
        "Periksa tenancy, stack, autentikasi, dan billing sebelum generate blueprint.",
      type: "review",
    },
  ],
};
