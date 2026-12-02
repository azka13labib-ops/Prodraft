"use client";

import { useEffect } from "react";
import { Clock, Copy, FolderOpen, Trash2, X } from "lucide-react";
import { ACCENT_THEMES, BUILDERS } from "@/config/builders";
import { BuilderIcon } from "@/components/BuilderIcon";
import type { BlueprintHistoryItem } from "@/lib/schemas";

export interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: BlueprintHistoryItem[];
  onOpenItem: (item: BlueprintHistoryItem) => void;
  onDuplicateItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
}

function formatRelativeDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function HistoryDrawer({
  isOpen,
  onClose,
  items,
  onOpenItem,
  onDuplicateItem,
  onDeleteItem,
}: HistoryDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/25 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Riwayat Blueprint"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Riwayat Blueprint ({items.length}/20)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Riwayat"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
              <Clock className="mb-2.5 h-6 w-6 text-slate-500" />
              <p className="text-xs font-semibold text-slate-800">
                Belum ada blueprint tersimpan
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Blueprint yang kamu buat akan otomatis tersimpan di browser ini.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const cfg = BUILDERS[item.blueprint.builderType];
              const theme = ACCENT_THEMES[cfg.accent];

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 transition-colors hover:border-slate-300"
                >
                  <div className="min-w-0">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium ${theme.badge}`}
                      >
                        <BuilderIcon name={cfg.icon} className="h-3 w-3" />
                        <span>{cfg.shortName}</span>
                      </span>
                      <span className="text-xs text-slate-600">
                        {formatRelativeDate(item.updatedAt)}
                      </span>
                    </div>
                    <h3 className="truncate text-sm font-semibold text-slate-900">
                      {item.blueprint.title || "Blueprint Tanpa Judul"}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-slate-600">
                      {item.blueprint.language} ({item.blueprint.agentMode})
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenItem(item);
                        onClose();
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      <span>Buka</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateItem(item.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>Duplikat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label={`Hapus ${item.blueprint.title}`}
                      className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
