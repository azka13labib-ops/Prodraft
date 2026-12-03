"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Cpu,
  FileText,
  Link2,
  Loader2,
  RotateCcw,
  Settings,
  Wand2,
  X,
} from "lucide-react";
import {
  ACCENT_THEMES,
  type BuilderConfig,
  type WizardOption,
  type WizardStepConfig,
} from "@/config/builders";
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

const SAMPLE_IDEAS: Record<BuilderType, { projectName: string; idea: string }> = {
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

const GENERATING_STAGES = [
  "Menganalisis keputusan arsitektur & batasan teknis...",
  "Merancang skema data & diagram alur Mermaid...",
  "Menyusun task sprint siap eksekusi AI coding agent...",
];

export interface ReferenceStepValue {
  url: string;
  projectName: string;
  idea: string;
  fetchedSummary?: FetchReferenceResponse | null;
}

export interface WizardShellProps {
  config: BuilderConfig;
  wizardData: Record<string, unknown>;
  onWizardDataChange: (next: Record<string, unknown>) => void;
  settings: RouterSettings;
  onSmartModelChange: (modelSmart: string) => void;
  onOpenSettings: () => void;
  onExit: () => void;
  onGenerate: () => Promise<void>;
  isGenerating: boolean;
  generateError?: string | null;
}

interface RecommendationState {
  ids: string[];
  reason: string;
}

export function WizardShell({
  config,
  wizardData,
  onWizardDataChange,
  settings,
  onSmartModelChange,
  onOpenSettings,
  onExit,
  onGenerate,
  isGenerating,
  generateError,
}: WizardShellProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [stepError, setStepError] = useState<string | null>(null);

  const [recommendingStepId, setRecommendingStepId] = useState<string | null>(
    null
  );
  const [recommendations, setRecommendations] = useState<
    Record<string, RecommendationState>
  >({});

  const [isFetchingRef, setIsFetchingRef] = useState(false);
  const [refFetchError, setRefFetchError] = useState<string | null>(null);
  const [generatingStage, setGeneratingStage] = useState(0);
  const [showSystemPrompt, setShowSystemPrompt] = useState(false);

  const defaultSystemPrompt = useMemo(() => {
    const { language, agentMode } = resolveWizardMeta(wizardData);
    return getBuilderGeneratePrompt(config.type, language, agentMode);
  }, [config.type, wizardData]);

  const activeSystemPrompt =
    typeof wizardData.__customSystemPrompt === "string"
      ? wizardData.__customSystemPrompt
      : defaultSystemPrompt;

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

  const theme = ACCENT_THEMES[config.accent];
  const currentStep = config.steps[stepIndex];
  const totalSteps = config.steps.length;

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

  function setField(key: string, value: unknown) {
    setStepError(null);
    onWizardDataChange({
      ...wizardData,
      [key]: value,
    });
  }

  function getRefValue(stepId: string): ReferenceStepValue {
    const raw = wizardData[stepId] as Partial<ReferenceStepValue> | undefined;
    return {
      url: raw?.url ?? "",
      projectName: raw?.projectName ?? "",
      idea: raw?.idea ?? "",
      fetchedSummary: raw?.fetchedSummary ?? null,
    };
  }

  function toggleMultiOption(stepId: string, optionId: string) {
    const current = Array.isArray(wizardData[stepId])
      ? (wizardData[stepId] as string[])
      : [];
    if (optionId === "none") {
      setField(stepId, current.includes("none") ? [] : ["none"]);
      return;
    }
    const withoutNone = current.filter((id) => id !== "none");
    const next = withoutNone.includes(optionId)
      ? withoutNone.filter((id) => id !== optionId)
      : [...withoutNone, optionId];
    setField(stepId, next);
  }

  async function handleRecommend(step: WizardStepConfig) {
    const options = step.options ?? [];
    if (options.length === 0) return;

    setStepError(null);
    setRecommendingStepId(step.id);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...buildRouterHeaders(settings, "fast"),
        },
        body: JSON.stringify({
          builderType: config.type,
          currentStepId: step.id,
          currentStepOptions: options.map((o) => ({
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

      const ids = Array.isArray(data.recommendedIds)
        ? (data.recommendedIds as string[])
        : [];
      setRecommendations((prev) => ({
        ...prev,
        [step.id]: {
          ids,
          reason: data.reason || "Direkomendasikan sesuai pilihan sebelumnya.",
        },
      }));

      if (step.type === "card-multi") {
        setField(step.id, ids);
      } else if (ids[0]) {
        setField(step.id, ids[0]);
      }
    } catch (err) {
      setStepError(
        err instanceof Error ? err.message : "Gagal memanggil AI Rekomendasi."
      );
    } finally {
      setRecommendingStepId(null);
    }
  }

  async function handleFetchReference(stepId: string) {
    const refVal = getRefValue(stepId);
    if (!refVal.url.trim()) {
      setRefFetchError("Masukkan URL referensi terlebih dahulu.");
      return;
    }
    setRefFetchError(null);
    setIsFetchingRef(true);
    try {
      const res = await fetch("/api/fetch-reference", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...buildRouterHeaders(settings, "fast"),
        },
        body: JSON.stringify({
          url: refVal.url.trim(),
          builderType: config.type,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menganalisis URL.");
      }

      const fetched = data as FetchReferenceResponse;
      setField(stepId, {
        ...refVal,
        projectName: refVal.projectName || fetched.appName,
        idea:
          refVal.idea ||
          `${fetched.summary}\n\nFitur kunci referensi: ${fetched.keyFeatures.join(", ")}.`,
        fetchedSummary: fetched,
      });
    } catch (err) {
      setRefFetchError(
        err instanceof Error
          ? err.message
          : "Gagal mengambil konten link. Silakan isi deskripsi manual."
      );
    } finally {
      setIsFetchingRef(false);
    }
  }

  function validateCurrentStep(): boolean {
    const step = currentStep;
    if (step.type === "card-single") {
      if (!wizardData[step.id]) {
        setStepError("Pilih salah satu opsi untuk melanjutkan.");
        return false;
      }
    } else if (step.type === "card-multi") {
      const selected = wizardData[step.id];
      if (!Array.isArray(selected) || selected.length === 0) {
        setStepError("Pilih minimal satu opsi untuk melanjutkan.");
        return false;
      }
    } else if (step.type === "hybrid-start") {
      if (!wizardData[step.id]) {
        setStepError("Pilih platform target terlebih dahulu.");
        return false;
      }
      if (step.secondarySection && !wizardData[step.secondarySection.id]) {
        setStepError("Pilih cara memulai terlebih dahulu.");
        return false;
      }
    } else if (step.type === "dual-select") {
      if (!wizardData[step.id]) {
        setStepError("Pilih Mode Agent terlebih dahulu.");
        return false;
      }
      if (step.secondarySection && !wizardData[step.secondarySection.id]) {
        setStepError("Pilih Bahasa Dokumen terlebih dahulu.");
        return false;
      }
    } else if (step.type === "reference-input") {
      const refVal = getRefValue(step.id);
      if (refVal.idea.trim().length < 5 && !refVal.fetchedSummary) {
        setStepError(
          "Isi konsep inti atau deskripsi produk (minimal 5 karakter) atau analisis link referensi."
        );
        return false;
      }
    }
    setStepError(null);
    return true;
  }

  function handleNext() {
    if (!validateCurrentStep()) return;
    if (stepIndex < totalSteps - 1) {
      setStepIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handlePrev() {
    setStepError(null);
    if (stepIndex > 0) {
      setStepIndex((i) => i - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function renderOptionCard(
    option: WizardOption,
    selected: boolean,
    onSelect: () => void,
    isRecommended: boolean,
    multi = false
  ) {
    return (
      <button
        key={option.id}
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={`group flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
          selected
            ? `${theme.border} ${theme.bgSoft} ring-1 ${theme.ring}`
            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
        }`}
      >
        <div className="mb-2.5 flex w-full items-start justify-between gap-2">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
              selected
                ? `${theme.border} bg-white ${theme.text}`
                : "border-slate-200 bg-slate-50 text-slate-700"
            }`}
          >
            <BuilderIcon name={option.icon} className="h-4 w-4" />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {isRecommended && (
              <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                <Wand2 className="h-3 w-3 text-amber-700" />
                <span>Saran AI</span>
              </span>
            )}
            {option.badge && (
              <span
                className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${theme.badge}`}
              >
                {option.badge}
              </span>
            )}
            <span
              aria-hidden="true"
              className={`flex h-4 w-4 items-center justify-center rounded-${
                multi ? "md" : "full"
              } border transition-colors ${
                selected
                  ? `${theme.border} ${theme.dot} text-white`
                  : "border-slate-400 bg-white"
              }`}
            >
              {selected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
            </span>
          </div>
        </div>

        <h3 className="text-sm font-semibold text-slate-900">{option.title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          {option.description}
        </p>
        {option.examples && (
          <p className="mt-2 text-xs text-slate-600">{option.examples}</p>
        )}
      </button>
    );
  }

  function renderGroupedOptions(
    stepId: string,
    options: WizardOption[],
    multi = false
  ) {
    const recIds = recommendations[stepId]?.ids ?? [];
    const groups = new Map<string, WizardOption[]>();
    for (const opt of options) {
      const groupName = opt.group ?? "__default__";
      const list = groups.get(groupName) ?? [];
      list.push(opt);
      groups.set(groupName, list);
    }

    return Array.from(groups.entries()).map(([groupName, items]) => (
      <div key={groupName} className="space-y-3">
        {groupName !== "__default__" && (
          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs font-semibold tracking-wide text-slate-700">
              {groupName.replace(/\s*—\s*/g, ": ")}
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>
        )}
        <div
          className={`grid grid-cols-1 gap-3 ${
            items.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"
          }`}
        >
          {items.map((opt) => {
            const selected = multi
              ? Array.isArray(wizardData[stepId]) &&
                (wizardData[stepId] as string[]).includes(opt.id)
              : wizardData[stepId] === opt.id;
            return renderOptionCard(
              opt,
              selected,
              () =>
                multi
                  ? toggleMultiOption(stepId, opt.id)
                  : setField(stepId, opt.id),
              recIds.includes(opt.id),
              multi
            );
          })}
        </div>
      </div>
    ));
  }

  function renderStepBody(step: WizardStepConfig) {
    const rec = recommendations[step.id];

    return (
      <div className="space-y-5">
        {step.aiRecommend && (
          <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-700">
              Bingung memilih? Minta AI menganalisis pilihanmu sebelumnya.
            </div>
            <button
              type="button"
              onClick={() => handleRecommend(step)}
              disabled={recommendingStepId === step.id}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {recommendingStepId === step.id ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-700" />
              ) : (
                <Wand2 className="h-3.5 w-3.5 text-blue-700" />
              )}
              <span>
                {recommendingStepId === step.id
                  ? "Menganalisis..."
                  : "AI Rekomendasikan"}
              </span>
            </button>
          </div>
        )}

        {rec && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
            <Wand2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <span className="font-semibold">Rekomendasi AI: </span>
              <span>{rec.reason}</span>
            </div>
          </div>
        )}

        {step.type === "card-single" && (
          <>
            {renderGroupedOptions(step.id, step.options ?? [], false)}
            {step.allowCustomNotes && (
              <div className="pt-1">
                <label
                  htmlFor={`${step.id}-notes`}
                  className="mb-1.5 block text-xs font-semibold text-slate-800"
                >
                  Catatan Tambahan (Opsional)
                </label>
                <textarea
                  id={`${step.id}-notes`}
                  rows={2}
                  value={
                    typeof wizardData[`${step.id}Notes`] === "string"
                      ? (wizardData[`${step.id}Notes`] as string)
                      : ""
                  }
                  onChange={(e) => setField(`${step.id}Notes`, e.target.value)}
                  placeholder={step.customNotesPlaceholder}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500"
                />
              </div>
            )}
          </>
        )}

        {step.type === "card-multi" &&
          renderGroupedOptions(step.id, step.options ?? [], true)}

        {(step.type === "hybrid-start" || step.type === "dual-select") && (
          <div className="space-y-6">
            <div>{renderGroupedOptions(step.id, step.options ?? [], false)}</div>
            {step.secondarySection && (
              <div className="space-y-3 border-t border-slate-200 pt-5">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {step.secondarySection.title}
                  </h3>
                  {step.secondarySection.subtitle && (
                    <p className="text-xs text-slate-600">
                      {step.secondarySection.subtitle}
                    </p>
                  )}
                </div>
                {renderGroupedOptions(
                  step.secondarySection.id,
                  step.secondarySection.options,
                  false
                )}
              </div>
            )}
          </div>
        )}

        {step.type === "reference-input" && step.referenceConfig && (
          <div className="space-y-4">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
              <label
                htmlFor="ref-url-input"
                className="block text-xs font-semibold text-slate-800"
              >
                {step.referenceConfig.urlLabel}
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    id="ref-url-input"
                    type="url"
                    value={getRefValue(step.id).url}
                    onChange={(e) =>
                      setField(step.id, {
                        ...getRefValue(step.id),
                        url: e.target.value,
                      })
                    }
                    placeholder={step.referenceConfig.urlPlaceholder}
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 font-mono text-xs text-slate-900 placeholder:text-slate-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleFetchReference(step.id)}
                  disabled={isFetchingRef}
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isFetchingRef ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-700" />
                  ) : (
                    <Wand2 className="h-3.5 w-3.5 text-blue-700" />
                  )}
                  <span>
                    {isFetchingRef
                      ? "Menganalisis link..."
                      : "Analisis Link dengan AI"}
                  </span>
                </button>
              </div>

              {refFetchError && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                  <span>{refFetchError}</span>
                </div>
              )}

              {getRefValue(step.id).fetchedSummary && (
                <div className="space-y-1.5 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-950">
                  <div className="font-semibold text-emerald-900">
                    Referensi Teranalisis:{" "}
                    {getRefValue(step.id).fetchedSummary?.appName}
                  </div>
                  <p>{getRefValue(step.id).fetchedSummary?.summary}</p>
                  <p>
                    <span className="font-semibold">Audiens:</span>{" "}
                    {getRefValue(step.id).fetchedSummary?.targetAudience}
                  </p>
                  <p>
                    <span className="font-semibold">Gaya UI:</span>{" "}
                    {getRefValue(step.id).fetchedSummary?.uiStyleNotes}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <span className="text-xs font-semibold text-slate-700">
                  Detail Produk
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const sample = SAMPLE_IDEAS[config.type];
                    setField(step.id, {
                      ...getRefValue(step.id),
                      projectName: sample.projectName,
                      idea: sample.idea,
                    });
                  }}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100"
                >
                  <Wand2 className="h-3 w-3 text-blue-700" />
                  <span>Isi Contoh Instan</span>
                </button>
              </div>
              <div>
                <label
                  htmlFor="ref-name-input"
                  className="mb-1.5 block text-xs font-semibold text-slate-800"
                >
                  {step.referenceConfig.nameLabel}
                </label>
                <input
                  id="ref-name-input"
                  type="text"
                  value={getRefValue(step.id).projectName}
                  onChange={(e) =>
                    setField(step.id, {
                      ...getRefValue(step.id),
                      projectName: e.target.value,
                    })
                  }
                  placeholder={step.referenceConfig.namePlaceholder}
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="ref-idea-input"
                  className="mb-1.5 block text-xs font-semibold text-slate-800"
                >
                  {step.referenceConfig.ideaLabel}
                </label>
                <textarea
                  id="ref-idea-input"
                  rows={5}
                  value={getRefValue(step.id).idea}
                  onChange={(e) =>
                    setField(step.id, {
                      ...getRefValue(step.id),
                      idea: e.target.value,
                    })
                  }
                  placeholder={step.referenceConfig.ideaPlaceholder}
                  className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-500"
                />
              </div>
            </div>
          </div>
        )}

        {step.type === "review" && (
          <div className="space-y-4">
            {isGenerating && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-xs text-blue-950"
              >
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-700" />
                <div className="space-y-0.5">
                  <div className="font-semibold">
                    Menyusun Blueprint ({generatingStage + 1}/
                    {GENERATING_STAGES.length})
                  </div>
                  <div className="text-blue-900">
                    {GENERATING_STAGES[generatingStage]}
                  </div>
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {config.steps
              .filter((s) => s.type !== "review")
              .map((s, idx) => {
                const val = wizardData[s.id];
                let display = "Belum diisi";

                if (s.type === "reference-input") {
                  const rv = getRefValue(s.id);
                  display = rv.projectName
                    ? `${rv.projectName}: ${rv.idea.slice(0, 90)}${rv.idea.length > 90 ? "..." : ""}`
                    : rv.idea.slice(0, 100) || "Belum diisi";
                } else if (Array.isArray(val)) {
                  const titles = val.map(
                    (id) => s.options?.find((o) => o.id === id)?.title ?? id
                  );
                  display = titles.join(", ") || "Belum dipilih";
                } else if (typeof val === "string" && val) {
                  const optTitle =
                    s.options?.find((o) => o.id === val)?.title ?? val;
                  if (s.secondarySection && wizardData[s.secondarySection.id]) {
                    const secVal = String(wizardData[s.secondarySection.id]);
                    const secTitle =
                      s.secondarySection.options.find((o) => o.id === secVal)
                        ?.title ?? secVal;
                    display = `${optTitle} (${secTitle})`;
                  } else {
                    display = optTitle;
                  }
                }

                return (
                  <div
                    key={s.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                        {String(idx + 1).padStart(2, "0")}. {s.label}
                      </div>
                      <div className="mt-1 break-words text-xs font-medium text-slate-900">
                        {display}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStepIndex(idx)}
                      className="min-h-[32px] shrink-0 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100"
                    >
                      Ubah
                    </button>
                  </div>
                );
              })}
            </div>

            {/* System Prompt Transparency & Customizer */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setShowSystemPrompt((prev) => !prev)}
                aria-expanded={showSystemPrompt}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50"
              >
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-indigo-600" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      System Prompt AI ({config.shortName})
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Instruksi arsitektur yang dikirim ke model AI (bisa dilihat atau disesuaikan)
                    </div>
                  </div>
                </div>
                {showSystemPrompt ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-600" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-600" />
                )}
              </button>

              {showSystemPrompt && (
                <div className="space-y-2.5 border-t border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-600">
                      {typeof wizardData.__customSystemPrompt === "string"
                        ? "Status: Disesuaikan manual"
                        : "Status: System Prompt bawaan"}
                    </span>
                    {typeof wizardData.__customSystemPrompt === "string" && (
                      <button
                        type="button"
                        onClick={() => setField("__customSystemPrompt", undefined)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Reset ke Default</span>
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={10}
                    value={activeSystemPrompt}
                    onChange={(e) =>
                      setField("__customSystemPrompt", e.target.value)
                    }
                    className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-xs leading-relaxed text-slate-800"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Glass Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${theme.border} ${theme.bgSoft} ${theme.text}`}
            >
              <BuilderIcon name={config.icon} className="h-4 w-4" />
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <span className={`truncate text-sm font-semibold ${theme.text}`}>
                {config.name}
              </span>
              <span className="hidden rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 sm:inline">
                Langkah {stepIndex + 1} dari {totalSteps}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2 py-1 sm:flex">
              <Cpu className="h-3.5 w-3.5 shrink-0 text-slate-600" />
              <label htmlFor="wizard-smart-model" className="sr-only">
                Model AI Aktif
              </label>
              <select
                id="wizard-smart-model"
                value={settings.modelSmart || DEFAULT_MODEL_SMART}
                onChange={(e) => onSmartModelChange(e.target.value)}
                className="max-w-[160px] truncate bg-transparent text-xs font-medium text-slate-800"
              >
                {modelOptions.map((m) => (
                  <option key={m} value={m} className="bg-white text-slate-900">
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Pengaturan 9Router"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <Settings className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onExit}
              aria-label="Keluar dari Wizard"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Numbered Stepper */}
        <div className="border-t border-slate-200 bg-white/60 px-4 py-2 sm:px-6">
          <div className="mx-auto flex max-w-5xl items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {config.steps.map((s, idx) => {
              const isCurrent = idx === stepIndex;
              const isCompleted = idx < stepIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (idx <= stepIndex) {
                      setStepError(null);
                      setStepIndex(idx);
                    }
                  }}
                  disabled={idx > stepIndex}
                  className={`inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    isCurrent
                      ? `${theme.bgSoft} ${theme.text} border ${theme.border}`
                      : isCompleted
                        ? "text-slate-800 hover:bg-slate-100"
                        : "cursor-default text-slate-500"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold ${
                      isCurrent
                        ? `${theme.dot} text-white`
                        : isCompleted
                          ? "bg-slate-200 text-slate-800"
                          : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {isCompleted ? <Check className="h-2.5 w-2.5" /> : idx + 1}
                  </span>
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Step Content */}
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            {config.shortName} (Langkah {stepIndex + 1} dari {totalSteps})
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {currentStep.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{currentStep.subtitle}</p>
        </div>

        {(stepError || generateError) && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
            <span>{stepError || generateError}</span>
          </div>
        )}

        <div className="flex-1">{renderStepBody(currentStep)}</div>

        {/* Footer Navigation */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
          <button
            type="button"
            onClick={handlePrev}
            disabled={stepIndex === 0 || isGenerating}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Sebelumnya</span>
          </button>

          {currentStep.type === "review" ? (
            <button
              type="button"
              onClick={() => void onGenerate()}
              disabled={isGenerating}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${theme.button}`}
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
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <span>Lanjutkan</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
