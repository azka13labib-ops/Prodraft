"use client";

import { useMemo } from "react";
import { ArrowRight, Clock, Cpu, FileCode2, Settings } from "lucide-react";
import { ACCENT_THEMES, BUILDER_LIST } from "@/config/builders";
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

const COMPATIBLE_TOOLS = [
  {
    name: "CURSOR",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2L2 19.5L12 15.5L22 19.5L12 2Z" />
      </svg>
    ),
  },
  {
    name: "KIRO",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 3C7.58 3 4 6.58 4 11v8.5c0 .28.22.5.5.5.15 0 .28-.06.38-.16L6.5 18l2.12 1.84c.1.1.23.16.38.16s.28-.06.38-.16L12 17.5l2.62 2.34c.1.1.23.16.38.16s.28-.06.38-.16L17.5 18l1.62 1.84c.1.1.23.16.38.16.28 0 .5-.22.5-.5V11c0-4.42-3.58-8-8-8zm-2.5 8c-.83 0-1.5-.67-1.5-1.5S8.67 8 9.5 8s1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 8 14.5 8s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
      </svg>
    ),
  },
  {
    name: "Google Antigravity",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2L4 20h4.5l1.8-4.5h3.4L15.5 20H20L12 2zm0 6.5l1.6 4h-3.2l1.6-4z" />
      </svg>
    ),
  },
  {
    name: "opencode",
    icon: (
      <svg
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <rect x="8" y="8" width="8" height="8" />
      </svg>
    ),
  },
  {
    name: "CODEX",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM10 15.5l-3-3 1.41-1.41L10 12.67l4.59-4.59L16 9.5l-6 6z" />
      </svg>
    ),
  },
  {
    name: "Claude Code",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20 9V7c0-1.1-.9-2-2-2h-3c0-1.66-1.34-3-3-3S9 3.34 9 5H6c-1.1 0-2 .9-2 2v2c-1.66 0-3 1.34-3 3s1.34 3 3 3v4c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-4c1.66 0 3-1.34 3-3s-1.34-3-3-3zm-2 10H6V7h12v12zm-9-6c-.83 0-1.5-.67-1.5-1.5S8.17 10 9 10s1.5.67 1.5 1.5S9.83 13 9 13zm6 0c-.83 0-1.5-.67-1.5-1.5S14.17 10 15 10s1.5.67 1.5 1.5S15.83 13 15 13z" />
      </svg>
    ),
  },
];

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
    <div className="relative flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Subtle top ambient wash for glass navbar depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(219,234,254,0.9),transparent)]"
      />

      {/* Glass Top Navigation (1 of 2 allowed glass surfaces) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/75 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-600 shadow-xs">
              <FileCode2 className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              SpecForge
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenHistory}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900"
            >
              <Clock className="h-3.5 w-3.5 text-slate-600" />
              <span className="hidden sm:inline">Riwayat</span>
              {historyCount > 0 && (
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
                  {historyCount}
                </span>
              )}
            </button>

            <div className="hidden min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 md:flex">
              <Cpu className="h-3.5 w-3.5 shrink-0 text-slate-600" />
              <label htmlFor="hub-smart-model" className="sr-only">
                Model AI Aktif
              </label>
              <select
                id="hub-smart-model"
                value={settings.modelSmart || DEFAULT_MODEL_SMART}
                onChange={(e) => onSmartModelChange(e.target.value)}
                className="max-w-[170px] truncate bg-transparent text-xs font-medium text-slate-800"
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
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isConfigured ? "bg-emerald-600" : "bg-amber-500"
                }`}
                aria-hidden="true"
              />
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {isConfigured ? "9Router Aktif" : "Atur 9Router"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:py-16">
        {/* Centered Hero */}
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <button
            type="button"
            onClick={onOpenSettings}
            className="mb-5 inline-flex min-h-[34px] items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:border-slate-300 hover:text-slate-900"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isConfigured ? "bg-emerald-600" : "bg-amber-500"
              }`}
              aria-hidden="true"
            />
            <span>
              {isConfigured
                ? `Terhubung ke 9Router (${settings.modelSmart || DEFAULT_MODEL_SMART})`
                : "Klik di sini untuk hubungkan 9Router & pilih model"}
            </span>
          </button>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Mau bikin aplikasi apa{" "}
            <span className="text-blue-600">hari ini?</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            <strong className="font-semibold text-slate-900">SpecForge</strong>{" "}
            mengubah ide kasar menjadi spesifikasi arsitektur siap bangun, agar
            AI coding agent mengeksekusi dengan presisi, tahap demi tahap.
          </p>
        </div>

        {/* 4-Column Horizontal Builder Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BUILDER_LIST.map((builder) => {
            const theme = ACCENT_THEMES[builder.accent];
            const cleanCta = builder.ctaLabel.replace(/\s*→\s*$/, "");

            return (
              <div
                key={builder.type}
                onClick={() => onSelectBuilder(builder.type)}
                className={`group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${theme.borderHover}`}
              >
                <div>
                  {/* Visual Blueprint Thumbnail */}
                  <div className="relative mb-4 flex h-32 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 px-3">
                    <span className="absolute right-2.5 bottom-2 text-[11px] font-medium text-slate-600">
                      {builder.steps.length} langkah
                    </span>
                    <BuilderBlueprintGraphic type={builder.type} />
                  </div>

                  {/* Title & Subtitle */}
                  <div className="mb-2 flex items-center gap-2">
                    <span className={`${theme.text}`}>
                      <BuilderIcon name={builder.icon} className="h-4 w-4" />
                    </span>
                    <h2 className="text-base font-bold text-slate-900">
                      {builder.shortName}
                    </h2>
                  </div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                    {builder.tagline}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {builder.description}
                  </p>
                </div>

                {/* Action Button */}
                <div className="mt-5 border-t border-slate-100 pt-3.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectBuilder(builder.type);
                    }}
                    className={`inline-flex min-h-[38px] w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${theme.bgSoft} ${theme.text} group-hover:brightness-95`}
                  >
                    <span>{cleanCta}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Compatible AI Coding Tools Pill Bar */}
        <section
          aria-label="Kompatibel dengan AI Coding Tools"
          className="mt-14 border-t border-slate-200 pt-10 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600">
            Kompatibel dengan tool AI coding favoritmu
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {COMPATIBLE_TOOLS.map((tool) => (
              <div
                key={tool.name}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-slate-700 shadow-2xs"
              >
                <span className="text-slate-700">{tool.icon}</span>
                <span className="font-mono text-xs font-bold tracking-tight text-slate-800">
                  {tool.name}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
