"use client";

import { useMemo } from "react";
import { Clock, Cpu, Settings } from "lucide-react";
import { BUILDER_LIST } from "@/config/builders";
import { BuilderIcon } from "@/components/BuilderIcon";
import { BuilderBlueprintGraphic } from "@/components/BlueprintIllustrations";
import { DEFAULT_MODEL_SMART, type RouterSettings } from "@/lib/settings";
import type { BuilderType } from "@/lib/schemas";

export interface BlueprintHubProps {
  onSelectBuilder: (type: BuilderType) => void;
  settings: RouterSettings;
  onSmartModelChange: (modelSmart: string) => void;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  historyCount: number;
}

const CARD_TAGS: Record<BuilderType, string> = {
  app_prd: "iOS & Android",
  game_gdd: "2D & Casual",
  web_prd: "Landing Page & Portfolio",
  saas_prd: "SaaS & Full-Stack",
};

export function BlueprintHub({
  onSelectBuilder,
  settings,
  onSmartModelChange,
  onOpenSettings,
  onOpenHistory,
  historyCount,
}: BlueprintHubProps) {
  const isConfigured = Boolean(
    settings.baseURL.trim() && settings.apiKey.trim()
  );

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

  return (
    <div className="relative flex min-h-screen flex-col bg-[#ffffff] text-[#0f1729]">
      {/* Subtle top ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_75%_50%_at_50%_-15%,rgba(86,81,236,0.09),transparent)]"
      />

      {/* Frosted Glass Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="text-[20px] font-extrabold tracking-[-0.035em] text-[#0f1729]">
              specforge<span className="text-[#5651ec]">.id</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenHistory}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#5651ec]/50 hover:text-[#0f1729]"
            >
              <Clock className="h-3.5 w-3.5 text-slate-600" />
              <span className="hidden sm:inline">Riwayat</span>
              {historyCount > 0 && (
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-800">
                  {historyCount}
                </span>
              )}
            </button>

            <div className="hidden min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 md:flex">
              <Cpu className="h-3.5 w-3.5 shrink-0 text-[#5651ec]" />
              <label htmlFor="hub-smart-model" className="sr-only">
                Model AI Aktif
              </label>
              <select
                id="hub-smart-model"
                value={settings.modelSmart || DEFAULT_MODEL_SMART}
                onChange={(e) => onSmartModelChange(e.target.value)}
                className="max-w-[170px] truncate bg-transparent text-xs font-semibold text-slate-800"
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
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#5651ec] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#4640db]"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isConfigured ? "bg-emerald-300" : "bg-amber-300"
                }`}
                aria-hidden="true"
              />
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {isConfigured ? "9Router" : "Atur 9Router"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Focused Main View: Hero + Exact 4 Blueprint Cards */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0f1729] sm:text-5xl">
            Mau bikin aplikasi apa{" "}
            <span className="font-black text-[#5651ec]">hari ini?</span>
          </h1>
          <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            <strong className="font-semibold text-[#0f1729]">SpecForge</strong>{" "}
            mengubah ide kasar menjadi spesifikasi arsitektur siap bangun, agar
            AI coding agent mengeksekusi dengan presisi, tahap demi tahap.
          </p>
        </div>

        {/* 4 Builder Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BUILDER_LIST.map((builder) => (
            <div
              key={builder.type}
              role="button"
              tabIndex={0}
              onClick={() => onSelectBuilder(builder.type)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectBuilder(builder.type);
                }
              }}
              className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#5651ec] hover:shadow-xl hover:shadow-[#5651ec]/10"
            >
              {/* CAD Blueprint Illustration Stage */}
              <div className="blueprint-grid relative flex h-36 w-full select-none items-center justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-slate-100/90 p-2 transition-colors group-hover:border-[#5651ec]/60">
                <span className="absolute top-1.5 left-2.5 z-10 font-mono text-[8.5px] font-semibold tracking-tight text-slate-600">
                  {builder.codeTag}
                </span>
                <span className="absolute right-2.5 bottom-1.5 z-10 font-mono text-[8px] text-slate-600">
                  {CARD_TAGS[builder.type]}
                </span>
                <div className="relative flex h-full w-full items-center justify-center py-1">
                  <BuilderBlueprintGraphic type={builder.type} />
                </div>
              </div>

              {/* Card Body */}
              <div className="mt-5 flex flex-1 flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-slate-600 transition-colors group-hover:text-[#5651ec]">
                    <BuilderIcon name={builder.icon} className="h-5 w-5" />
                  </span>
                  <h2 className="text-xl font-bold text-[#0f1729] transition-colors group-hover:text-[#5651ec]">
                    {builder.shortName}
                  </h2>
                </div>
                <span className="mt-1 inline-block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-600 transition-colors group-hover:text-[#5651ec]/90">
                  {builder.tagline}
                </span>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {builder.description}
                </p>
              </div>

              {/* Card Footer CTA */}
              <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-700 transition-colors group-hover:text-[#5651ec]">
                <span>{builder.ctaLabel}</span>
                <span className="text-base transition-transform group-hover:translate-x-1">
                  →
                </span>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
