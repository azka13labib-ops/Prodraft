"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Code2,
  Cpu,
  Link2,
  Loader2,
  RotateCcw,
  Settings,
  X,
} from "lucide-react";
import { BUILDERS } from "@/config/builders";
import { BuilderIcon } from "@/components/BuilderIcon";
import {
  getBuilderGeneratePrompt,
  resolveWizardMeta,
} from "@/lib/prompts";
import {
  DEFAULT_MODEL_SMART,
  buildRouterHeaders,
  type RouterSettings,
} from "@/lib/settings";
import type { BuilderType, FetchReferenceResponse } from "@/lib/schemas";

export interface StudioBuilderProps {
  builderType: BuilderType;
  wizardData: Record<string, unknown>;
  onWizardDataChange: (next: Record<string, unknown>) => void;
  settings: RouterSettings;
  onSmartModelChange: (modelSmart: string) => void;
  onOpenSettings: () => void;
  onBack: () => void;
  onGenerate: () => Promise<void>;
  isGenerating: boolean;
  generateError?: string | null;
}

const SAMPLE_IDEAS: Record<
  BuilderType,
  { projectName: string; idea: string }
> = {
  app_prd: {
    projectName: "KasirSaku",
    idea: "Aplikasi kasir mobile offline-first untuk UMKM kuliner dan warung kopi. Mendukung pencatatan transaksi harian tanpa internet, sinkronisasi otomatis saat online, serta rekap laba rugi mingguan.",
  },
  game_gdd: {
    projectName: "HexaMerge 2048",
    idea: "Game puzzle 2D berbasis grid heksagonal di mana pemain menggabungkan ubin bernomor sama dengan mekanik kombo berantai, power-up bom baris, dan skor tertinggi lokal.",
  },
  web_prd: {
    projectName: "KilatStudio",
    idea: "Landing page agensi desain dan pengembangan web B2B yang menargetkan founder startup. Fokus pada konversi booking konsultasi 15 menit, studi kasus terukur, paket harga transparan, dan SEO teknis.",
  },
  saas_prd: {
    projectName: "InvoicePulse",
    idea: "Platform SaaS penagihan dan pengingat faktur otomatis untuk agensi dan freelancer. Mendukung multi-workspace tim, manajemen klien, link pembayaran otomatis, dan pelacakan status bayar.",
  },
};

const EXPECTED_OUTPUT_SECTIONS: Record<BuilderType, string[]> = {
  app_prd: [
    "Ringkasan Produk & Target Pengguna",
    "Core Features (MVP vs Post-MVP + Acceptance Criteria)",
    "Arsitektur Mobile & Strategi Offline Sync",
    "Skema Data, Monetisasi & Kepatuhan GDPR",
    "Diagram Arsitektur Mermaid & Daftar Sprint Coding",
  ],
  game_gdd: [
    "Konsep Inti & Target Pemain",
    "Core Gameplay Loop & Kontrol Permainan",
    "Katalog Aset (Sprite, UI, Animasi) & Audio (SFX/BGM)",
    "Sistem Progresi & Monetisasi",
    "Diagram Alur Game Mermaid & Daftar Sprint Coding",
  ],
  web_prd: [
    "Ringkasan Brand & Target Pengunjung",
    "Wireframe Copywriting per Bagian Halaman",
    "Strategi SEO Teknis & Schema JSON-LD",
    "Arsitektur Komponen Tailwind & Integrasi Konversi",
    "Diagram Alur Mermaid & Daftar Sprint Coding",
  ],
  saas_prd: [
    "Ringkasan Platform & Core Features (MVP vs Post-MVP)",
    "Skema Database Multi-Tenant (org_id & RLS)",
    "Matriks Izin RBAC & Spesifikasi Auth / Billing",
    "Daftar Endpoint API & Pelacakan Event",
    "Diagram Arsitektur Mermaid & Daftar Sprint Coding",
  ],
};

const GENERATING_STAGES = [
  "Menganalisis arsitektur & batasan teknis...",
  "Merancang skema data & diagram Mermaid...",
  "Menyusun daftar sprint untuk AI coding agent...",
];

export function StudioBuilder({
  builderType,
  wizardData,
  onWizardDataChange,
  settings,
  onSmartModelChange,
  onOpenSettings,
  onBack,
  onGenerate,
  isGenerating,
  generateError,
}: StudioBuilderProps) {
  const config = BUILDERS[builderType];

  const [isFetchingRef, setIsFetchingRef] = useState(false);
  const [refError, setRefError] = useState<string | null>(null);
  const [isRecommending, setIsRecommending] = useState(false);
  const [recommendReason, setRecommendReason] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [generatingStage, setGeneratingStage] = useState(0);
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);

  useEffect(() => {
    if (!isGenerating) {
      setGeneratingStage(0);
      return;
    }
    const timer = setInterval(() => {
      setGeneratingStage((prev) =>
        prev < GENERATING_STAGES.length - 1 ? prev + 1 : prev
      );
    }, 4500);
    return () => clearInterval(timer);
  }, [isGenerating]);

  useEffect(() => {
    if (!isPromptModalOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsPromptModalOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPromptModalOpen]);

  const modelOptions = useMemo(
    () =>
      Array.from(
        new Set([
          ...(settings.cachedModels ?? []),
          settings.modelSmart || DEFAULT_MODEL_SMART,
          DEFAULT_MODEL_SMART,
        ])
      ).filter(Boolean),
    [settings.cachedModels, settings.modelSmart]
  );

  // Pick the 4-5 most impactful decision steps for clean tactile pills/selectors
  const primaryStep = useMemo(
    () =>
      config.steps.find((s) =>
        ["platform", "genre", "category", "saasType"].includes(s.id)
      ) ?? null,
    [config.steps]
  );

  const techStackStep = useMemo(
    () =>
      config.steps.find(
        (s) => s.id === "techStack" || s.id === "framework"
      ) ?? null,
    [config.steps]
  );

  const languageOptions = useMemo(
    () => [
      { id: "Bahasa Indonesia", label: "Indonesia" },
      { id: "English", label: "English" },
    ],
    []
  );

  const modeOptions = useMemo(
    () => [
      { id: "Lite", label: "Lite (Ringkas)" },
      { id: "Standard Production", label: "Standard" },
      { id: "Deep Agent Spec", label: "Deep Spec" },
    ],
    []
  );

  const refValue = useMemo(() => {
    const raw = wizardData.reference as
      | {
          url?: string;
          projectName?: string;
          idea?: string;
          fetchedSummary?: FetchReferenceResponse | null;
        }
      | undefined;
    return {
      url: raw?.url ?? "",
      projectName: raw?.projectName ?? "",
      idea: raw?.idea ?? "",
      fetchedSummary: raw?.fetchedSummary ?? null,
    };
  }, [wizardData.reference]);

  const { language, agentMode } = resolveWizardMeta(wizardData);

  const defaultSystemPrompt = useMemo(
    () => getBuilderGeneratePrompt(builderType, language, agentMode),
    [builderType, language, agentMode]
  );

  const activeSystemPrompt =
    typeof wizardData.__customSystemPrompt === "string"
      ? wizardData.__customSystemPrompt
      : defaultSystemPrompt;

  function setField(key: string, value: unknown) {
    setValidationError(null);
    onWizardDataChange({
      ...wizardData,
      [key]: value,
    });
  }

  async function handleFetchReference() {
    if (!refValue.url.trim()) {
      setRefError("Masukkan URL referensi terlebih dahulu.");
      return;
    }
    setRefError(null);
    setIsFetchingRef(true);
    try {
      const res = await fetch("/api/fetch-reference", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...buildRouterHeaders(settings, "fast"),
        },
        body: JSON.stringify({
          url: refValue.url.trim(),
          builderType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menganalisis link.");
      }

      const fetched = data as FetchReferenceResponse;
      setField("reference", {
        ...refValue,
        projectName: refValue.projectName || fetched.appName,
        idea:
          refValue.idea ||
          `${fetched.summary}\n\nFitur kunci referensi: ${fetched.keyFeatures.join(", ")}.`,
        fetchedSummary: fetched,
      });
    } catch (err) {
      setRefError(
        err instanceof Error
          ? err.message
          : "Gagal mengambil link. Isi deskripsi manual di bawah."
      );
    } finally {
      setIsFetchingRef(false);
    }
  }

  async function handleRecommendStack() {
    if (!techStackStep?.options?.length) return;
    setRecommendReason(null);
    setValidationError(null);
    setIsRecommending(true);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...buildRouterHeaders(settings, "fast"),
        },
        body: JSON.stringify({
          builderType,
          currentStepId: techStackStep.id,
          currentStepOptions: techStackStep.options.map((o) => ({
            id: o.id,
            title: o.title,
            description: o.description,
          })),
          previousAnswers: wizardData,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mendapatkan rekomendasi.");
      }
      const bestId = data.recommendedIds?.[0];
      if (bestId) {
        setField(techStackStep.id, bestId);
      }
      setRecommendReason(data.reason || "Dipilih sesuai profil proyekmu.");
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : "Gagal memanggil rekomendasi."
      );
    } finally {
      setIsRecommending(false);
    }
  }

  function handleSubmit() {
    if (refValue.idea.trim().length < 5 && !refValue.fetchedSummary) {
      setValidationError(
        "Isi deskripsi ide produk (minimal 5 karakter) atau gunakan tombol Isi Contoh."
      );
      return;
    }
    setValidationError(null);
    void onGenerate();
  }

  const selectedPrimaryTitle =
    primaryStep?.options?.find((o) => o.id === wizardData[primaryStep.id])
      ?.title ?? "Otomatis";
  const selectedStackTitle =
    techStackStep?.options?.find((o) => o.id === wizardData[techStackStep.id])
      ?.title ?? "Otomatis";

  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-900">
      {/* Frosted Glass Top Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/75 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              disabled={isGenerating}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 disabled:opacity-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali</span>
            </button>

            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <BuilderIcon name={config.icon} className="h-4 w-4" />
              </span>
              <span className="truncate text-sm font-bold text-zinc-950">
                {config.shortName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPromptModalOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950"
            >
              <Code2 className="h-3.5 w-3.5 text-zinc-500" />
              <span className="hidden sm:inline">System Prompt</span>
            </button>

            <div className="hidden min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 sm:flex">
              <Cpu className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
              <label htmlFor="studio-smart-model" className="sr-only">
                Model AI Aktif
              </label>
              <select
                id="studio-smart-model"
                value={settings.modelSmart || DEFAULT_MODEL_SMART}
                onChange={(e) => onSmartModelChange(e.target.value)}
                className="max-w-[160px] truncate bg-transparent text-xs font-medium text-zinc-800"
              >
                {modelOptions.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Pengaturan 9Router"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
              Buat Spesifikasi {config.shortName}
            </h1>
            <p className="mt-1 text-sm text-zinc-600">{config.description}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              const sample = SAMPLE_IDEAS[builderType];
              setField("reference", {
                ...refValue,
                projectName: sample.projectName,
                idea: sample.idea,
              });
            }}
            className="inline-flex min-h-[38px] shrink-0 items-center self-start rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-50"
          >
            Isi Contoh
          </button>
        </div>

        {(validationError || generateError) && (
          <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
            <span>{validationError || generateError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Core Brief + Tactile Choices */}
          <div className="space-y-5 lg:col-span-7">
            <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6">
              <div>
                <label
                  htmlFor="studio-project-name"
                  className="mb-1.5 block text-xs font-semibold text-zinc-800"
                >
                  Nama Proyek
                </label>
                <input
                  id="studio-project-name"
                  type="text"
                  value={refValue.projectName}
                  onChange={(e) =>
                    setField("reference", {
                      ...refValue,
                      projectName: e.target.value,
                    })
                  }
                  placeholder={`Contoh: ${SAMPLE_IDEAS[builderType].projectName}`}
                  className="min-h-[42px] w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2 text-sm font-medium text-zinc-950 placeholder:text-zinc-500 focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="studio-idea"
                  className="mb-1.5 block text-xs font-semibold text-zinc-800"
                >
                  Konsep Inti &amp; Masalah yang Diselesaikan
                </label>
                <textarea
                  id="studio-idea"
                  rows={5}
                  value={refValue.idea}
                  onChange={(e) =>
                    setField("reference", {
                      ...refValue,
                      idea: e.target.value,
                    })
                  }
                  placeholder={SAMPLE_IDEAS[builderType].idea}
                  className="w-full resize-y rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 text-sm leading-relaxed text-zinc-950 placeholder:text-zinc-500 focus:border-indigo-500 focus:bg-white"
                />
              </div>

              {/* Reference URL */}
              <div className="border-t border-zinc-100 pt-4">
                <label
                  htmlFor="studio-ref-url"
                  className="mb-1.5 block text-xs font-semibold text-zinc-800"
                >
                  Link Referensi (Opsional)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                    <input
                      id="studio-ref-url"
                      type="url"
                      value={refValue.url}
                      onChange={(e) =>
                        setField("reference", {
                          ...refValue,
                          url: e.target.value,
                        })
                      }
                      placeholder="https://..."
                      className="min-h-[40px] w-full rounded-lg border border-zinc-200 bg-zinc-50/70 py-2 pl-9 pr-3 text-xs text-zinc-950 placeholder:text-zinc-500 focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleFetchReference()}
                    disabled={isFetchingRef}
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-50 disabled:opacity-50"
                  >
                    {isFetchingRef && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                    )}
                    <span>
                      {isFetchingRef ? "Menganalisis..." : "Analisis Link"}
                    </span>
                  </button>
                </div>

                {refError && (
                  <p className="mt-2 text-xs text-amber-800">{refError}</p>
                )}

                {refValue.fetchedSummary && (
                  <div className="mt-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                    <span className="font-semibold">
                      {refValue.fetchedSummary.appName}:
                    </span>{" "}
                    {refValue.fetchedSummary.summary}
                  </div>
                )}
              </div>
            </div>

            {/* Tactile Pill Decisions */}
            <div className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6">
              {/* Language + Depth Segmented Controls */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <span className="mb-2 block text-xs font-semibold text-zinc-800">
                    Bahasa Dokumen
                  </span>
                  <div className="flex rounded-lg border border-zinc-200 bg-zinc-100 p-1">
                    {languageOptions.map((opt) => {
                      const active = language === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setField("language", opt.id)}
                          className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? "bg-white text-zinc-950 shadow-2xs"
                              : "text-zinc-600 hover:text-zinc-900"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="mb-2 block text-xs font-semibold text-zinc-800">
                    Kedalaman Spesifikasi
                  </span>
                  <div className="flex rounded-lg border border-zinc-200 bg-zinc-100 p-1">
                    {modeOptions.map((opt) => {
                      const active = agentMode
                        .toLowerCase()
                        .includes(opt.id.split(" ")[0].toLowerCase());
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setField("agentMode", opt.id)}
                          className={`flex-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? "bg-white text-zinc-950 shadow-2xs"
                              : "text-zinc-600 hover:text-zinc-900"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Primary Focus Chips */}
              {primaryStep?.options && (
                <div>
                  <span className="mb-2 block text-xs font-semibold text-zinc-800">
                    {primaryStep.label}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {primaryStep.options.map((opt) => {
                      const selected = wizardData[primaryStep.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setField(primaryStep.id, opt.id)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                            selected
                              ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                              : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                          }`}
                        >
                          {opt.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tech Stack Chips + Recommend */}
              {techStackStep?.options && (
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-800">
                      {techStackStep.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleRecommendStack()}
                      disabled={isRecommending}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 disabled:opacity-50"
                    >
                      {isRecommending
                        ? "Memilih..."
                        : "Sarankan otomatis"}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {techStackStep.options.map((opt) => {
                      const selected = wizardData[techStackStep.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setField(techStackStep.id, opt.id)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                            selected
                              ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                              : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                          }`}
                        >
                          {opt.title}
                        </button>
                      );
                    })}
                  </div>
                  {recommendReason && (
                    <p className="mt-2 text-xs text-zinc-600">
                      {recommendReason}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Clean Editorial Blueprint Summary & Generate CTA */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 rounded-2xl border border-zinc-200 bg-white p-6">
              <div className="border-b border-zinc-100 pb-4">
                <h2 className="text-sm font-bold text-zinc-950">
                  Ringkasan Blueprint
                </h2>
                <p className="mt-1 text-xs text-zinc-600">
                  Dokumen akan disusun menggunakan instruksi peran khusus{" "}
                  <strong className="font-semibold text-zinc-800">
                    {config.shortName}
                  </strong>
                  .
                </p>
              </div>

              <dl className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Proyek</dt>
                  <dd className="truncate font-semibold text-zinc-900">
                    {refValue.projectName || "Belum diberi nama"}
                  </dd>
                </div>
                {primaryStep && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-500">{primaryStep.label}</dt>
                    <dd className="truncate font-semibold text-zinc-900">
                      {selectedPrimaryTitle}
                    </dd>
                  </div>
                )}
                {techStackStep && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-zinc-500">{techStackStep.label}</dt>
                    <dd className="truncate font-semibold text-zinc-900">
                      {selectedStackTitle}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Bahasa &amp; Mode</dt>
                  <dd className="font-semibold text-zinc-900">
                    {language} ({agentMode})
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-zinc-100 pt-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-800">
                    Bagian yang Akan Dihasilkan
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPromptModalOpen(true)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Ubah System Prompt
                  </button>
                </div>
                <ul className="space-y-2 text-xs text-zinc-700">
                  {EXPECTED_OUTPUT_SECTIONS[builderType].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {isGenerating && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-5 flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-3 text-xs text-zinc-900"
                >
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-600" />
                  <div>
                    <div className="font-semibold">
                      Menyusun Blueprint ({generatingStage + 1}/
                      {GENERATING_STAGES.length})
                    </div>
                    <div className="text-zinc-700">
                      {GENERATING_STAGES[generatingStage]}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isGenerating}
                className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyusun Blueprint...</span>
                  </>
                ) : (
                  <span>Generate Blueprint</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Clean Modal for Inspecting / Editing System Prompt */}
      {isPromptModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/25 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="System Prompt AI"
        >
          <div
            className="fixed inset-0"
            onClick={() => setIsPromptModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
              <div>
                <h2 className="text-sm font-bold text-zinc-950">
                  System Prompt AI ({config.shortName})
                </h2>
                <p className="text-xs text-zinc-600">
                  Instruksi arsitektur yang dikirim ke model AI saat generate.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPromptModalOpen(false)}
                aria-label="Tutup System Prompt"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              <textarea
                aria-label="Isi System Prompt"
                rows={14}
                value={activeSystemPrompt}
                onChange={(e) =>
                  setField("__customSystemPrompt", e.target.value)
                }
                className="w-full resize-y rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs leading-relaxed text-zinc-800 focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="flex items-center justify-between border-t border-zinc-200 px-5 py-3.5">
              {typeof wizardData.__customSystemPrompt === "string" ? (
                <button
                  type="button"
                  onClick={() => setField("__customSystemPrompt", undefined)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset ke Default</span>
                </button>
              ) : (
                <span className="text-xs text-zinc-500">
                  Menggunakan prompt bawaan {config.shortName}
                </span>
              )}

              <button
                type="button"
                onClick={() => setIsPromptModalOpen(false)}
                className="min-h-[38px] rounded-lg bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
