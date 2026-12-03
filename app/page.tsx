"use client";

import { useCallback, useEffect, useState } from "react";
import { BUILDERS } from "@/config/builders";
import { BlueprintHub } from "@/components/BlueprintHub";
import { WizardShell } from "@/components/WizardShell";
import { PrdWorkspace } from "@/components/PrdWorkspace";
import { SettingsModal } from "@/components/SettingsModal";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { compileBlueprintToMarkdown } from "@/lib/markdown";
import {
  DEFAULT_ROUTER_SETTINGS,
  SETTINGS_STORAGE_KEY,
  buildRouterHeaders,
  type RouterSettings,
} from "@/lib/settings";
import {
  deleteHistoryEntry,
  duplicateHistoryEntry,
  loadHistory,
  upsertHistoryItem,
} from "@/lib/history";
import type {
  BlueprintDocument,
  BlueprintHistoryItem,
  BuilderType,
} from "@/lib/schemas";

type AppView = "hub" | "wizard" | "workspace";

interface ActiveSession {
  view: AppView;
  builderType: BuilderType;
  wizardData: Record<string, unknown>;
  blueprint: BlueprintDocument | null;
  historyId: string | null;
}

const SESSION_STORAGE_KEY = "specforge_active_session_v2";

const DEFAULT_SESSION: ActiveSession = {
  view: "hub",
  builderType: "app_prd",
  wizardData: {},
  blueprint: null,
  historyId: null,
};

export default function HomePage() {
  const [session, setSession] = useState<ActiveSession>(DEFAULT_SESSION);
  const [settings, setSettings] = useState<RouterSettings>(
    DEFAULT_ROUTER_SETTINGS
  );
  const [history, setHistory] = useState<BlueprintHistoryItem[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  // Hydrate settings, history, and active session on mount
  useEffect(() => {
    try {
      const rawSettings = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (rawSettings) {
        const parsed = JSON.parse(rawSettings) as Partial<RouterSettings>;
        setSettings({
          baseURL: typeof parsed.baseURL === "string" ? parsed.baseURL : "",
          apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : "",
          modelFast:
            typeof parsed.modelFast === "string" && parsed.modelFast.trim()
              ? parsed.modelFast
              : DEFAULT_ROUTER_SETTINGS.modelFast,
          modelSmart:
            typeof parsed.modelSmart === "string" && parsed.modelSmart.trim()
              ? parsed.modelSmart
              : DEFAULT_ROUTER_SETTINGS.modelSmart,
          cachedModels: Array.isArray(parsed.cachedModels)
            ? parsed.cachedModels.filter((m): m is string => typeof m === "string")
            : [],
        });
      }

      setHistory(loadHistory());

      const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (rawSession) {
        const parsedSession = JSON.parse(rawSession) as Partial<ActiveSession>;
        if (
          parsedSession.view === "workspace" &&
          parsedSession.blueprint
        ) {
          setSession({
            view: "workspace",
            builderType: parsedSession.blueprint.builderType,
            wizardData: parsedSession.wizardData ?? {},
            blueprint: parsedSession.blueprint,
            historyId: parsedSession.historyId ?? null,
          });
        } else if (
          parsedSession.view === "wizard" &&
          parsedSession.builderType &&
          parsedSession.builderType in BUILDERS
        ) {
          setSession({
            view: "wizard",
            builderType: parsedSession.builderType,
            wizardData: parsedSession.wizardData ?? {},
            blueprint: null,
            historyId: null,
          });
        }
      }
    } catch {
      // Ignore corrupt localStorage data
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist active session
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore quota errors
    }
  }, [session, isHydrated]);

  // Persist router settings
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(settings)
      );
    } catch {
      // Ignore quota errors
    }
  }, [settings, isHydrated]);

  const handleSelectBuilder = useCallback((builderType: BuilderType) => {
    setGenerateError(null);
    setSession({
      view: "wizard",
      builderType,
      wizardData: {},
      blueprint: null,
      historyId: null,
    });
  }, []);

  const handleGenerate = useCallback(async () => {
    setGenerateError(null);
    setIsGenerating(true);
    try {
      const { __customSystemPrompt, ...cleanWizardData } = session.wizardData;
      const customSystemPrompt =
        typeof __customSystemPrompt === "string"
          ? __customSystemPrompt
          : undefined;

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...buildRouterHeaders(settings, "smart"),
        },
        body: JSON.stringify({
          builderType: session.builderType,
          wizardData: cleanWizardData,
          customSystemPrompt,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghasilkan blueprint.");
      }

      const blueprint = data as BlueprintDocument;
      const saved = upsertHistoryItem(
        history,
        blueprint,
        session.wizardData,
        session.historyId
      );
      setHistory(saved.items);

      setSession((prev) => ({
        ...prev,
        view: "workspace",
        blueprint,
        historyId: saved.id,
      }));
    } catch (err) {
      setGenerateError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat generate blueprint."
      );
    } finally {
      setIsGenerating(false);
    }
  }, [session.builderType, session.wizardData, session.historyId, settings, history]);

  const handleBlueprintChange = useCallback(
    (updated: BlueprintDocument) => {
      setSession((prev) => ({ ...prev, blueprint: updated }));
      const saved = upsertHistoryItem(
        history,
        updated,
        session.wizardData,
        session.historyId
      );
      setHistory(saved.items);
    },
    [history, session.wizardData, session.historyId]
  );

  const handleRefineSection = useCallback(
    async (sectionKey: string, instruction: string) => {
      if (!session.blueprint) return;

      const currentContent = sectionKey.startsWith("domainSections.")
        ? (session.blueprint.domainSections as Record<string, unknown>)[
            sectionKey.slice("domainSections.".length)
          ]
        : (session.blueprint as unknown as Record<string, unknown>)[sectionKey];

      const fullContext = compileBlueprintToMarkdown(session.blueprint);
      const res = await fetch("/api/refine", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...buildRouterHeaders(settings, "smart"),
        },
        body: JSON.stringify({
          builderType: session.blueprint.builderType,
          sectionKey,
          currentContent,
          instruction,
          fullContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal merevisi section.");
      }

      const updatedBlueprint = sectionKey.startsWith("domainSections.")
        ? ({
            ...session.blueprint,
            domainSections: {
              ...session.blueprint.domainSections,
              [sectionKey.slice("domainSections.".length)]: data.updatedContent,
            },
          } as BlueprintDocument)
        : ({
            ...session.blueprint,
            [sectionKey]: data.updatedContent,
          } as BlueprintDocument);

      handleBlueprintChange(updatedBlueprint);
    },
    [session.blueprint, settings, handleBlueprintChange]
  );

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
          <div className="h-4 w-4 rounded-full border-2 border-slate-300 border-t-blue-600 animate-spin" />
          <span>Memuat workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {session.view === "workspace" && session.blueprint ? (
        <PrdWorkspace
          blueprint={session.blueprint}
          onChange={handleBlueprintChange}
          onRefineSection={handleRefineSection}
          onBackToHub={() => setSession(DEFAULT_SESSION)}
          settings={settings}
          onSmartModelChange={(modelSmart) =>
            setSettings((prev) => ({ ...prev, modelSmart }))
          }
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      ) : session.view === "wizard" ? (
        <WizardShell
          config={BUILDERS[session.builderType]}
          wizardData={session.wizardData}
          onWizardDataChange={(wizardData) =>
            setSession((prev) => ({ ...prev, wizardData }))
          }
          settings={settings}
          onSmartModelChange={(modelSmart) =>
            setSettings((prev) => ({ ...prev, modelSmart }))
          }
          onOpenSettings={() => setIsSettingsOpen(true)}
          onExit={() => {
            setGenerateError(null);
            setSession(DEFAULT_SESSION);
          }}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          generateError={generateError}
        />
      ) : (
        <BlueprintHub
          onSelectBuilder={handleSelectBuilder}
          settings={settings}
          onSmartModelChange={(modelSmart) =>
            setSettings((prev) => ({ ...prev, modelSmart }))
          }
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenHistory={() => setIsHistoryOpen(true)}
          historyCount={history.length}
        />
      )}

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={setSettings}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        items={history}
        onOpenItem={(item) => {
          setSession({
            view: "workspace",
            builderType: item.blueprint.builderType,
            wizardData: item.wizardData ?? {},
            blueprint: item.blueprint,
            historyId: item.id,
          });
        }}
        onDuplicateItem={(id) =>
          setHistory((prev) => duplicateHistoryEntry(prev, id))
        }
        onDeleteItem={(id) =>
          setHistory((prev) => deleteHistoryEntry(prev, id))
        }
      />
    </>
  );
}
