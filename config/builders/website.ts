import type { BuilderConfig } from "./types";

export const WEBSITE_BUILDER_CONFIG: BuilderConfig = {
  type: "web_prd",
  codeTag: "+ CAD_DRAFT // WEB_PRD.01",
  name: "Website PRD Builder",
  shortName: "Website PRD",
  tagline: "Landing Page, Company Profile & Conversion Site",
  description:
    "Rancang spesifikasi website dengan wireframe copywriting per section, strategi SEO + JSON-LD, arsitektur Tailwind, dan konversi.",
  ctaLabel: "Mulai Website PRD Sekarang →",
  accent: "purple",
  icon: "Globe",
  steps: [
    {
      id: "category",
      label: "Kategori",
      title: "Pilih Kategori Website",
      subtitle:
        "Setiap kategori menentukan struktur halaman, tone copywriting, dan metrik konversi.",
      type: "card-single",
      options: [
        {
          id: "product_landing",
          title: "Landing Page Produk / SaaS",
          description:
            "Fokus konversi tinggi: hero value prop, social proof, pricing, dan CTA jelas.",
          examples: "Contoh: Linear, Stripe, Raycast, Supabase",
          icon: "Rocket",
          badge: "Populer",
        },
        {
          id: "company_agency",
          title: "Profil Perusahaan & Agensi",
          description:
            "Membangun kredibilitas layanan, studi kasus klien, tim, dan form konsultasi.",
          examples: "Contoh: McKinsey, Vercel Agency, Studio Neat",
          icon: "Building2",
        },
        {
          id: "portfolio",
          title: "Portofolio Pribadi & Kreatif",
          description:
            "Menampilkan karya pilihan, tulisan, dan identitas personal yang berkarakter.",
          examples: "Contoh: Paco Coursey, Rauno Freiberg",
          icon: "User",
        },
        {
          id: "blog_media",
          title: "Blog & Media Konten",
          description:
            "Arsitektur artikel cepat, kategori, newsletter signup, dan SEO editorial.",
          examples: "Contoh: Substack, Smashing Magazine",
          icon: "Newspaper",
        },
        {
          id: "catalog_store",
          title: "Showcase Katalog Produk / Toko",
          description:
            "Etalase produk dengan filter, varian, dan checkout langsung atau WhatsApp.",
          examples: "Contoh: Gumroad Store, Katalog UMKM Modern",
          icon: "ShoppingBag",
        },
        {
          id: "event_webinar",
          title: "Website Event & Registrasi Webinar",
          description:
            "Agenda acara, profil pembicara, countdown, dan formulir pendaftaran.",
          examples: "Contoh: Vercel Ship, Luma Event Page",
          icon: "Calendar",
        },
      ],
    },
    {
      id: "reference",
      label: "Referensi",
      title: "Referensi Website & Identitas Brand",
      subtitle:
        "Tempel URL kompetitor/inspirasi untuk dianalisis AI, lalu tuliskan tujuan utama websitemu.",
      type: "reference-input",
      referenceConfig: {
        urlLabel: "URL Website Inspirasi / Kompetitor (Opsional)",
        urlPlaceholder: "https://linear.app",
        nameLabel: "Nama Brand / Website",
        namePlaceholder: "Contoh: Studio Kilat / Kopi Nusantara",
        ideaLabel: "Deskripsi Brand, Target Audiens & Tujuan Utama",
        ideaPlaceholder:
          "Jelaskan produk/jasa yang ditawarkan, siapa pengunjung utamanya, dan aksi apa yang diinginkan (daftar waitlist, beli, kontak WA)...",
      },
    },
    {
      id: "designStyle",
      label: "Gaya Desain",
      title: "Arah Desain Visual Website",
      subtitle: "Pilih estetika tata letak, tipografi, dan sistem warna.",
      type: "card-single",
      options: [
        {
          id: "dark_technical",
          title: "Dark Mode Technical",
          description:
            "Latar zinc-950, border 1px tipis, tipografi presisi, dan nuansa developer tool.",
          examples: "Contoh: Linear, Vercel, Resend",
          icon: "Terminal",
          badge: "Populer",
        },
        {
          id: "clean_editorial",
          title: "Clean Editorial Light",
          description:
            "Latar terang, kontras serif/sans elegan, dan hierarki bacaan yang nyaman.",
          examples: "Contoh: Stripe Press, Notion",
          icon: "FileText",
        },
        {
          id: "bento_grid",
          title: "Bento Grid Modern",
          description:
            "Tata letak kartu modular asimetris untuk memamerkan fitur secara visual.",
          examples: "Contoh: Apple Product Pages, Cron",
          icon: "LayoutGrid",
        },
        {
          id: "glassmorphism",
          title: "Glassmorphism Premium",
          description:
            "Lapisan blur transparan, highlight border halus, dan kedalaman visual modern.",
          icon: "Sparkles",
        },
        {
          id: "brutal_mono",
          title: "Minimalist Brutal / Mono",
          description:
            "Grid tegas, font monospace dominan, kontras ekstrem tanpa ornamen berlebih.",
          icon: "Square",
        },
      ],
    },
    {
      id: "techStack",
      label: "Tech Stack",
      title: "Stack Frontend Website",
      subtitle:
        "Pilih teknologi web yang optimal untuk kecepatan, SEO, dan kemudahan maintenance.",
      type: "card-single",
      aiRecommend: true,
      options: [
        {
          id: "nextjs_tailwind",
          title: "Next.js + Tailwind CSS",
          description:
            "Fleksibel untuk SSR/SSG, API routes form/webhook, dan komponen interaktif.",
          icon: "Code",
          badge: "Populer",
        },
        {
          id: "astro_tailwind",
          title: "Astro + Tailwind CSS (Static/SEO Speed)",
          description:
            "Zero-JS by default dengan skor Lighthouse 100 untuk landing page & blog.",
          icon: "Zap",
        },
        {
          id: "html_alpine",
          title: "HTML/Tailwind + Alpine.js",
          description:
            "Ultra-ringan tanpa build step berat, cocok untuk situs statis sederhana.",
          icon: "FileCode",
        },
        {
          id: "nextjs_mdx_cms",
          title: "Next.js + MDX / Headless CMS",
          description:
            "Ideal untuk blog teknis, dokumentasi produk, atau media konten.",
          icon: "BookOpen",
        },
      ],
    },
    {
      id: "ctaSeo",
      label: "CTA & SEO",
      title: "Strategi Konversi (CTA) & SEO",
      subtitle:
        "Pilih mekanisme konversi pengunjung dan fondasi optimasi mesin pencari.",
      type: "card-multi",
      aiRecommend: true,
      options: [
        {
          id: "lead_waitlist",
          title: "Lead Form / Waitlist",
          description:
            "Formulir email/kontak dengan validasi dan notifikasi instan.",
          icon: "Mail",
        },
        {
          id: "whatsapp_checkout",
          title: "Direct WhatsApp / Checkout",
          description:
            "Tombol aksi langsung menuju chat WhatsApp atau halaman pembayaran.",
          icon: "MessageCircle",
        },
        {
          id: "technical_seo",
          title: "Technical SEO + OpenGraph + Sitemap",
          description:
            "Meta tags dinamis, OG image, robots.txt, dan sitemap.xml otomatis.",
          icon: "Search",
        },
        {
          id: "schema_jsonld",
          title: "Schema Markup (JSON-LD)",
          description:
            "Structured data untuk Product, Organization, FAQ, atau Article.",
          icon: "Code2",
        },
        {
          id: "programmatic_seo",
          title: "Blog / Programmatic SEO",
          description:
            "Halaman konten terstruktur untuk menangkap traffic kata kunci long-tail.",
          icon: "TrendingUp",
        },
      ],
    },
    {
      id: "integrations",
      label: "Integrasi",
      title: "Integrasi Layanan Pihak Ketiga",
      subtitle: "Pilih tool eksternal yang perlu disambungkan ke website.",
      type: "card-multi",
      options: [
        {
          id: "analytics",
          title: "Analytics (PostHog / Plausible / GA4)",
          description: "Pelacakan funnel pengunjung, klik CTA, dan pageview.",
          icon: "BarChart3",
        },
        {
          id: "email_marketing",
          title: "Email Marketing (Resend / Mailchimp)",
          description: "Otomatisasi welcome email, newsletter, dan lead alert.",
          icon: "Send",
        },
        {
          id: "payment_link",
          title: "Payment Link (Midtrans / Stripe)",
          description: "Pembayaran instan untuk produk digital atau jasa.",
          icon: "CreditCard",
        },
        {
          id: "cms",
          title: "CMS (Sanity / Notion)",
          description: "Kelola artikel, testimoni, atau katalog tanpa edit kode.",
          icon: "Database",
        },
        {
          id: "none",
          title: "Tanpa Integrasi Eksternal",
          description: "Website mandiri tanpa ketergantungan layanan luar.",
          icon: "ShieldOff",
        },
      ],
    },
    {
      id: "agentMode",
      label: "Mode Agent",
      title: "Mode & Kedalaman Spec Agent",
      subtitle: "Atur seberapa detail wireframe copywriting dan komponennya.",
      type: "card-single",
      options: [
        {
          id: "Lite",
          title: "Lite",
          description: "Ringkas, fokus section inti agar cepat langsung dibangun.",
          icon: "Zap",
        },
        {
          id: "Standard Production",
          title: "Standard Production",
          description:
            "Copywriting wireframe lengkap, SEO tags, dan struktur komponen Tailwind.",
          icon: "CheckCircle",
          badge: "Populer",
        },
        {
          id: "Deep Conversion + Full Tailwind Wireframe",
          title: "Deep Conversion + Full Tailwind Wireframe",
          description:
            "Detail copy per-blok, variasi A/B CTA, JSON-LD penuh, dan sprint implementasi.",
          icon: "Layers",
        },
      ],
    },
    {
      id: "language",
      label: "Bahasa",
      title: "Bahasa Output Dokumen",
      subtitle: "Pilih bahasa untuk dokumen PRD dan copywriting wireframe.",
      type: "card-single",
      options: [
        {
          id: "Bahasa Indonesia",
          title: "Bahasa Indonesia",
          description:
            "PRD dan contoh copywriting halaman ditulis dalam Bahasa Indonesia.",
          icon: "Globe",
          badge: "Default",
        },
        {
          id: "English",
          title: "English",
          description:
            "PRD and landing page copywriting wireframe written in English.",
          icon: "Globe",
        },
      ],
    },
    {
      id: "review",
      label: "Review",
      title: "Tinjau Konfigurasi Website PRD",
      subtitle:
        "Periksa pilihan desain, stack, dan SEO sebelum generate blueprint.",
      type: "review",
    },
  ],
};
