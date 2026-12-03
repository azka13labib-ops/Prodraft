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
    <div className="flex min-h-screen flex-col bg-[#fafafa] text-zinc-900">
      {/* Frosted Glass Top Bar (Single glass surface on Hub) */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/75 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="text-[19px] font-extrabold tracking-[-0.03em] text-zinc-950">
              specforge<span className="text-indigo-600">.id</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenHistory}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950"
            >
              <Clock className="h-3.5 w-3.5 text-zinc-500" />
              <span className="hidden sm:inline">Riwayat</span>
              {historyCount > 0 && (
                <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] font-semibold text-zinc-800">
                  {historyCount}
                </span>
              )}
            </button>

            <div className="hidden min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 md:flex">
              <Cpu className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
              <label htmlFor="hub-smart-model" className="sr-only">
                Model AI Aktif
              </label>
              <select
                id="hub-smart-model"
                value={settings.modelSmart || DEFAULT_MODEL_SMART}
                onChange={(e) => onSmartModelChange(e.target.value)}
                className="max-w-[170px] truncate bg-transparent text-xs font-medium text-zinc-800"
              >
                {modelOptions.map((m) => (
                  <option key={m} value={m} className="bg-white text-zinc-900">
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Pengaturan 9Router"
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isConfigured ? "bg-emerald-400" : "bg-amber-400"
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

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl">
            Mau bikin aplikasi apa{" "}
            <span className="text-indigo-600">hari ini?</span>
          </h1>
          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base">
            Pilih jenis dokumen di bawah untuk menyusun spesifikasi teknis dan
            daftar tugas terstruktur bagi AI coding agent.
          </p>
        </div>

        {/* 4 Builder Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BUILDER_LIST.map((builder) => (
            <button
              key={builder.type}
              type="button"
              onClick={() => onSelectBuilder(builder.type)}
              className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-500/60 hover:shadow-lg hover:shadow-zinc-900/5"
            >
              {/* Clean Illustration Stage (No graph-paper grid, no monospace CAD tags) */}
              <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-xl bg-zinc-100/80 p-3 transition-colors group-hover:bg-indigo-50/50">
                <BuilderBlueprintGraphic type={builder.type} />
              </div>

              <div className="mt-5 flex flex-1 flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 transition-colors group-hover:text-indigo-600">
                    <BuilderIcon name={builder.icon} className="h-4 w-4" />
                  </span>
                  <h2 className="text-lg font-bold tracking-tight text-zinc-950 transition-colors group-hover:text-indigo-600">
                    {builder.shortName}
                  </h2>
                </div>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600">
                  {builder.description}
                </p>
              </div>

              <div className="mt-5 w-full border-t border-zinc-100 pt-3.5 text-xs font-semibold text-zinc-700 transition-colors group-hover:text-indigo-600">
                {builder.ctaLabel}
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
