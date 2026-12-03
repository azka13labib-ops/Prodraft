"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
  Server,
  X,
} from "lucide-react";
import {
  DEFAULT_MODEL_FAST,
  DEFAULT_MODEL_SMART,
  type RouterSettings,
} from "@/lib/settings";

export interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: RouterSettings;
  onSave: (next: RouterSettings) => void;
}

interface ModelSelectorProps {
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
  models: string[];
  placeholder: string;
}

function ModelSelector({
  id,
  label,
  hint,
  value,
  onChange,
  models,
  placeholder,
}: ModelSelectorProps) {
  const hasModels = models.length > 0;
  const isCustom = !hasModels || (Boolean(value) && !models.includes(value));
  const [customMode, setCustomMode] = useState(isCustom);

  useEffect(() => {
    if (hasModels && value && models.includes(value)) {
      setCustomMode(false);
    }
  }, [hasModels, value, models]);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-slate-800">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-600">{hint}</span>
          {hasModels && (
            <button
              type="button"
              onClick={() => setCustomMode((prev) => !prev)}
              className="text-xs font-medium text-blue-700 underline-offset-2 hover:underline"
            >
              {customMode ? "Pilih dari daftar" : "Ketik ID manual"}
            </button>
          )}
        </div>
      </div>

      {hasModels && !customMode ? (
        <select
          id={id}
          value={models.includes(value) ? value : ""}
          onChange={(e) => {
            if (e.target.value === "__custom__") {
              setCustomMode(true);
            } else {
              onChange(e.target.value);
            }
          }}
          className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          {!models.includes(value) && (
            <option value="" disabled>
              Pilih model...
            </option>
          )}
          {models.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
          <option value="__custom__">Ketik ID model manual...</option>
        </select>
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          spellCheck={false}
          className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-500"
        />
      )}
    </div>
  );
}

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSave,
}: SettingsModalProps) {
  const [draft, setDraft] = useState<RouterSettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testStatus, setTestStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
      setTestStatus(null);
    }
  }, [isOpen, settings]);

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

  async function handleFetchModels() {
    setTestStatus(null);
    if (!draft.baseURL.trim() || !draft.apiKey.trim()) {
      setTestStatus({
        type: "error",
        message: "Isi 9Router Base URL dan API Key terlebih dahulu.",
      });
      return;
    }

    setIsTesting(true);
    try {
      const res = await fetch("/api/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseURL: draft.baseURL.trim(),
          apiKey: draft.apiKey.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengambil daftar model.");
      }

      const models = Array.isArray(data.models) ? (data.models as string[]) : [];
      setDraft((prev) => ({
        ...prev,
        cachedModels: models,
        modelFast:
          prev.modelFast && models.includes(prev.modelFast)
            ? prev.modelFast
            : models[0] ?? prev.modelFast,
        modelSmart:
          prev.modelSmart && models.includes(prev.modelSmart)
            ? prev.modelSmart
            : models[0] ?? prev.modelSmart,
      }));
      setTestStatus({
        type: "success",
        message: `Terhubung (${models.length} model tersedia)`,
      });
    } catch (err) {
      setTestStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Koneksi gagal.",
      });
    } finally {
      setIsTesting(false);
    }
  }

  function handleSave() {
    onSave({
      baseURL: draft.baseURL.trim(),
      apiKey: draft.apiKey.trim(),
      modelFast: draft.modelFast.trim() || DEFAULT_MODEL_FAST,
      modelSmart: draft.modelSmart.trim() || DEFAULT_MODEL_SMART,
      cachedModels: draft.cachedModels,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700">
              <Server className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="settings-modal-title"
                className="text-sm font-semibold text-slate-900"
              >
                Pengaturan 9Router &amp; Model
              </h2>
              <p className="text-xs text-slate-600">
                Disimpan lokal di browser. Menggantikan .env.local jika diisi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
        >
        <div className="space-y-4 px-5 py-5">
          <div>
            <label
              htmlFor="router-base-url"
              className="mb-1.5 block text-xs font-semibold text-slate-800"
            >
              9Router Base URL
            </label>
            <input
              id="router-base-url"
              type="url"
              value={draft.baseURL}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, baseURL: e.target.value }))
              }
              placeholder="http://localhost:20128/v1"
              spellCheck={false}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="router-api-key"
              className="mb-1.5 block text-xs font-semibold text-slate-800"
            >
              API Key
            </label>
            <div className="relative">
              <input
                id="router-api-key"
                type={showKey ? "text" : "password"}
                value={draft.apiKey}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, apiKey: e.target.value }))
                }
                placeholder="sk-..."
                spellCheck={false}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-10 font-mono text-xs text-slate-900 placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? "Sembunyikan API key" : "Tampilkan API key"}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Fetch Models / Test Connection */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={handleFetchModels}
              disabled={isTesting}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isTesting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-700" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5 text-blue-700" />
              )}
              <span>
                {isTesting ? "Menghubungkan..." : "Ambil Model & Tes Koneksi"}
              </span>
            </button>

            {testStatus && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
                  testStatus.type === "success"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                    : "border-red-300 bg-red-50 text-red-900"
                }`}
              >
                {testStatus.type === "success" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-700" />
                )}
                <span className="max-w-[220px] truncate">
                  {testStatus.message}
                </span>
              </span>
            )}
          </div>

          <div className="space-y-3.5 border-t border-slate-200 pt-4">
            <ModelSelector
              id="model-fast"
              label="Fast Model"
              hint="Rekomendasi & analisis link"
              value={draft.modelFast}
              onChange={(modelFast) =>
                setDraft((prev) => ({ ...prev, modelFast }))
              }
              models={draft.cachedModels}
              placeholder={DEFAULT_MODEL_FAST}
            />

            <ModelSelector
              id="model-smart"
              label="Smart Model"
              hint="Generate & revisi blueprint"
              value={draft.modelSmart}
              onChange={(modelSmart) =>
                setDraft((prev) => ({ ...prev, modelSmart }))
              }
              models={draft.cachedModels}
              placeholder={DEFAULT_MODEL_SMART}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3.5">
          <button
            type="button"
            onClick={() => {
              setDraft({
                baseURL: "",
                apiKey: "",
                modelFast: DEFAULT_MODEL_FAST,
                modelSmart: DEFAULT_MODEL_SMART,
                cachedModels: [],
              });
              setTestStatus(null);
            }}
            className="min-h-[36px] text-xs font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Hapus konfigurasi tersimpan
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              Simpan Pengaturan
            </button>
          </div>
        </div>
        </form>
      </div>
    </div>
  );
}
