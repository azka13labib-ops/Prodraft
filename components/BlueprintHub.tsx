"use client";

import { useMemo } from "react";
import { Clock, Cpu, FileCode2, Settings } from "lucide-react";
import { ACCENT_THEMES, BUILDER_LIST } from "@/config/builders";
import { BuilderIcon } from "@/components/BuilderIcon";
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
      {/* Subtle top ambient wash so the white glass navbar has depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(219,234,254,0.85),transparent)]"
      />

      {/* Glass Top Navigation (1 of 2 allowed glass surfaces) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/75 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-600 shadow-xs">
              <FileCode2 className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold tracking-tight text-slate-900">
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
        {/* Left-aligned Editorial Hero */}
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            Spesifikasi Teknis &amp; Arsitektur
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Mau bikin aplikasi apa hari ini?
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Pilih jenis blueprint untuk menyusun PRD atau GDD terstruktur,
            lengkap dengan diagram arsitektur Mermaid dan daftar sprint yang
            siap dijalankan di Cursor, Claude Code, Google Antigravity, atau
            OpenCode.
          </p>
        </div>

        {/* Builder Selection Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {BUILDER_LIST.map((builder, idx) => {
            const theme = ACCENT_THEMES[builder.accent];
            const cleanCta = builder.ctaLabel.replace(/\s*→\s*$/, "");

            return (
              <section
                key={builder.type}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-6 transition-colors ${
                  idx === 0
                    ? "border-slate-300 shadow-sm"
                    : "border-slate-200"
                } ${theme.borderHover}`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${theme.border} ${theme.bgSoft} ${theme.text}`}
                      >
                        <BuilderIcon name={builder.icon} className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-semibold text-slate-900">
                          {builder.name}
                        </h2>
                        <p className="text-xs text-slate-600">
                          {builder.tagline}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {builder.steps.length} langkah
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600">
                    {builder.description}
                  </p>
                </div>

                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectBuilder(builder.type)}
                    className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${theme.button}`}
                  >
                    {cleanCta}
                  </button>
                </div>
              </section>
            );
          })}
        </div>

        {/* Footer */}
        <footer className="mt-12 border-t border-slate-200 pt-6 text-xs text-slate-600">
          Format ekspor kompatibel untuk Cursor, Claude Code, Google
          Antigravity, OpenCode, dan Codex.
        </footer>
      </main>
    </div>
  );
}
