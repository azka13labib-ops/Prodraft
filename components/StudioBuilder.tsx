"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Cpu,
  FileText,
  Link2,
  Loader2,
  RotateCcw,
  Settings,
  Sparkles,
  Wand2,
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
    projectName: "KasirSaku AI",
    idea: "Aplikasi kasir mobile offline-first untuk UMKM kuliner & warung kopi. Mendukung scan struk belanja bahan baku, pencatatan transaksi harian tanpa internet, sinkronisasi otomatis saat online, serta laporan laba rugi mingguan via WhatsApp.",
  },
  game_gdd: {
    projectName: "HexaMerge 2048",
    idea: "Game puzzle 2D berbasis grid heksagonal di mana pemain menggabungkan ubin bernomor sama dengan twist kombo berantai, power-up bom baris, mode harian tanpa akhir, dan skor tertinggi lokal.",
  },
  web_prd: {
    projectName: "KilatStudio",
    idea: "Landing page agensi desain & pengembangan web B2B yang menargetkan founder startup. Fokus pada konversi booking konsultasi gratis 15 menit, menampilkan studi kasus terukur, paket harga transparan, dan SEO teknis.",
  },
  saas_prd: {
    projectName: "InvoicePulse",
    idea: "Platform SaaS penagihan dan pengingat faktur otomatis untuk agensi & freelancer. Mendukung multi-workspace tim, manajemen klien, pembuatan link pembayaran otomatis, dan pelacakan status pembayaran real-time.",
  },
};

const EXPECTED_OUTPUT_SECTIONS: Record<BuilderType, string[]> = {
  app_prd: [
    "Ringkasan Produk & Target Pengguna",
    "Core Features (MVP vs Post-MVP + Acceptance Criteria)",
    "Mobile Architecture & Offline Sync Strategy",
    "Data Model & Monetisasi / Kepatuhan GDPR",
    "Diagram Arsitektur Mermaid + AI Agent Task Sprints",
  ],
  game_gdd: [
    "Konsep Inti & Target Pemain",
    "Core Gameplay Loop & Mechanics / Controls",
    "Asset Catalog (Sprite, UI, Animasi) & Sound Design (SFX/BGM)",
    "Progression & Monetisasi",
    "Diagram Alur Game Mermaid + AI Agent Task Sprints",
  ],
  web_prd: [
    "Ringkasan Brand & Target Pengunjung",
    "Copywriting Wireframe per Section (Hero s/d Final CTA)",
    "Technical SEO Strategy & Schema JSON-LD",
    "Tailwind Component Architecture & Integrasi Konversi",
    "Diagram Arsitektur Mermaid + AI Agent Task Sprints",
  ],
  saas_prd: [
    "Ringkasan Platform & Core Features (MVP vs Post-MVP)",
    "Multi-Tenant Database Schema (org_id & RLS)",
    "Matriks Izin RBAC & Spesifikasi Auth / Billing Webhook",
    "API Endpoints & Event Analytics",
    "Diagram Arsitektur Mermaid + AI Agent Task Sprints",
  ],
};

const GENERATING_STAGES = [
  "Menganalisis arsitektur & batasan teknis...",
  "Merancang skema data & diagram Mermaid...",
  "Menyusun task sprint siap eksekusi AI coding agent...",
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

  // Extract key choice steps from config for compact inline selectors
  const selectableSteps = useMemo(
    () =>
      config.steps.filter(
        (s) =>
          s.type === "card-single" ||
          s.type === "hybrid-start" ||
          s.type === "dual-select"
      ),
    [config.steps]
  );

  const techStackStep = useMemo(
    () =>
      config.steps.find(
        (s) => s.id === "techStack" || s.id === "framework"
      ) ?? null,
    [config.steps]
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
        throw new Error(data.error || "Gagal mendapatkan rekomendasi AI.");
      }
      const bestId = data.recommendedIds?.[0];
      if (bestId) {
        setField(techStackStep.id, bestId);
      }
      setRecommendReason(data.reason || "Dipilih sesuai profil proyekmu.");
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : "Gagal memanggil rekomendasi AI."
      );
    } finally {
      setIsRecommending(false);
    }
  }

  function handleSubmit() {
    if (refValue.idea.trim().length < 5 && !refValue.fetchedSummary) {
      setValidationError(
        "Isi deskripsi ide produk (minimal 5 karakter) atau klik 'Isi Contoh Instan'."
      );
      return;
    }
    setValidationError(null);
    void onGenerate();
  }

  return (
    <div className="min-h-screen bg-[#fbfcfe] text-[#0f1729]">
      {/* Top ambient gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_75%_50%_at_50%_-15%,rgba(86,81,236,0.08),transparent)]"
      />

      {/* Frosted Glass Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/75 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              disabled={isGenerating}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#5651ec]/50 hover:text-[#0f1729] disabled:opacity-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali</span>
            </button>

            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#5651ec]/30 bg-[#5651ec]/10 text-[#5651ec]">
                <BuilderIcon name={config.icon} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-[#0f1729]">
                  {config.shortName} Studio
                </div>
              </div>
              <span className="hidden rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 sm:inline">
                {config.codeTag.replace(/^\+\s*/, "")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 sm:flex">
              <Cpu className="h-3.5 w-3.5 shrink-0 text-[#5651ec]" />
              <label htmlFor="studio-smart-model" className="sr-only">
                Model AI Aktif
              </label>
              <select
                id="studio-smart-model"
                value={settings.modelSmart || DEFAULT_MODEL_SMART}
                onChange={(e) => onSmartModelChange(e.target.value)}
                className="max-w-[160px] truncate bg-transparent text-xs font-semibold text-slate-800"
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
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-[#5651ec]/50 hover:text-[#0f1729]"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Two-Column Grid */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5651ec]">
              {config.tagline}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0f1729] sm:text-3xl">
              Susun Blueprint {config.shortName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{config.description}</p>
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
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-[#5651ec]/50 hover:text-[#5651ec]"
          >
            <Wand2 className="h-3.5 w-3.5 text-[#5651ec]" />
            <span>Isi Contoh Instan</span>
          </button>
        </div>

        {(validationError || generateError) && (
          <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
            <span>{validationError || generateError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Panel: Idea, Reference & Quick Specs */}
          <div className="space-y-5 lg:col-span-7">
            {/* Project Name & Core Idea */}
            <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div>
                <label
                  htmlFor="studio-project-name"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  1. Nama Proyek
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
                  className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm font-medium text-[#0f1729] placeholder:text-slate-500 focus:border-[#5651ec] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="studio-idea"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  2. Konsep Inti &amp; Masalah yang Diselesaikan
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
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm leading-relaxed text-[#0f1729] placeholder:text-slate-500 focus:border-[#5651ec] focus:bg-white"
                />
              </div>

              {/* Optional Reference URL Analyzer */}
              <div className="border-t border-slate-100 pt-4">
                <label
                  htmlFor="studio-ref-url"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Link Referensi / Kompetitor (Opsional)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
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
                      className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 font-mono text-xs text-[#0f1729] placeholder:text-slate-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleFetchReference()}
                    disabled={isFetchingRef}
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#5651ec]/50 hover:text-[#5651ec] disabled:opacity-50"
                  >
                    {isFetchingRef ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#5651ec]" />
                    ) : (
                      <Wand2 className="h-3.5 w-3.5 text-[#5651ec]" />
                    )}
                    <span>
                      {isFetchingRef ? "Menganalisis..." : "Analisis Link AI"}
                    </span>
                  </button>
                </div>

                {refError && (
                  <p className="mt-2 text-xs text-amber-800">{refError}</p>
                )}

                {refValue.fetchedSummary && (
                  <div className="mt-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                    <span className="font-semibold">
                      Referensi Teranalisis ({refValue.fetchedSummary.appName}):
                    </span>{" "}
                    {refValue.fetchedSummary.summary}
                  </div>
                )}
              </div>
            </div>

            {/* Compact Configuration Grid */}
            <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  3. Parameter Arsitektur &amp; Output
                </h2>
                {techStackStep && (
                  <button
                    type="button"
                    onClick={() => void handleRecommendStack()}
                    disabled={isRecommending}
                    className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 transition-colors hover:border-[#5651ec]/50 hover:text-[#5651ec] disabled:opacity-50"
                  >
                    {isRecommending ? (
                      <Loader2 className="h-3 w-3 animate-spin text-[#5651ec]" />
                    ) : (
                      <Sparkles className="h-3 w-3 text-[#5651ec]" />
                    )}
                    <span>
                      {isRecommending
                        ? "Memilih..."
                        : "AI Rekomendasikan Stack"}
                    </span>
                  </button>
                )}
              </div>

              {recommendReason && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                  <span className="font-semibold">Rekomendasi AI: </span>
                  {recommendReason}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {selectableSteps.map((step) => {
                  const currentVal =
                    typeof wizardData[step.id] === "string"
                      ? (wizardData[step.id] as string)
                      : "";
                  const options = step.options ?? [];

                  return (
                    <div key={step.id}>
                      <label
                        htmlFor={`param-${step.id}`}
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        {step.id === "mode_bahasa" ? "Mode Agent" : step.label}
                      </label>
                      <select
                        id={`param-${step.id}`}
                        value={currentVal}
                        onChange={(e) => setField(step.id, e.target.value)}
                        className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-[#0f1729] focus:border-[#5651ec] focus:bg-white"
                      >
                        <option value="">Otomatis / Standar AI</option>
                        {options.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}

                {/* Secondary language/mode selector if dual-select or hybrid-start */}
                {selectableSteps
                  .filter((s) => s.secondarySection)
                  .map((step) => {
                    const sec = step.secondarySection!;
                    const currentVal =
                      typeof wizardData[sec.id] === "string"
                        ? (wizardData[sec.id] as string)
                        : "";
                    return (
                      <div key={sec.id}>
                        <label
                          htmlFor={`param-${sec.id}`}
                          className="mb-1 block text-xs font-semibold text-slate-700"
                        >
                          {sec.title}
                        </label>
                        <select
                          id={`param-${sec.id}`}
                          value={currentVal}
                          onChange={(e) => setField(sec.id, e.target.value)}
                          className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-[#0f1729] focus:border-[#5651ec] focus:bg-white"
                        >
                          <option value="">Default ({sec.options[0]?.title})</option>
                          {sec.options.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Right Panel: Crystal-Clear System Prompt + Output Contract + Generate CTA */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#5651ec]" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    System Prompt AI ({config.shortName})
                  </h2>
                </div>
                {typeof wizardData.__customSystemPrompt === "string" && (
                  <button
                    type="button"
                    onClick={() => setField("__customSystemPrompt", undefined)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <p className="mb-2.5 text-xs text-slate-600">
                Instruksi peran dan standar teknis yang dikirim ke AI. Otomatis
                menyesuaikan bahasa &amp; mode yang kamu pilih, atau bisa kamu
                ubah langsung di bawah:
              </p>

              <textarea
                aria-label="System Prompt AI"
                rows={12}
                value={activeSystemPrompt}
                onChange={(e) =>
                  setField("__customSystemPrompt", e.target.value)
                }
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11.5px] leading-relaxed text-slate-800 focus:border-[#5651ec] focus:bg-white"
              />

              {/* Expected Output Structure */}
              <div className="mt-4 border-t border-slate-100 pt-3.5">
                <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Struktur Blueprint yang Dihasilkan:
                </div>
                <ul className="space-y-1 text-xs text-slate-700">
                  {EXPECTED_OUTPUT_SECTIONS[builderType].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5651ec]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Generate Progress & CTA */}
              {isGenerating && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-4 flex items-center gap-3 rounded-xl border border-[#5651ec]/30 bg-[#5651ec]/5 px-3.5 py-3 text-xs text-[#0f1729]"
                >
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#5651ec]" />
                  <div>
                    <div className="font-semibold">
                      Menyusun Blueprint ({generatingStage + 1}/
                      {GENERATING_STAGES.length})
                    </div>
                    <div className="text-slate-600">
                      {GENERATING_STAGES[generatingStage]}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isGenerating}
                className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#5651ec] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4640db] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyusun Blueprint...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Generate Blueprint Sekarang</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
