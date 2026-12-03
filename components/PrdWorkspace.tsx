"use client";

import {
  isValidElement,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Cpu,
  Download,
  Eye,
  FolderArchive,
  Loader2,
  PenLine,
  Plus,
  Printer,
  Settings,
  Trash2,
  Wand2,
} from "lucide-react";
import { ACCENT_THEMES, BUILDERS } from "@/config/builders";
import { BuilderIcon } from "@/components/BuilderIcon";
import { MermaidDiagram } from "@/components/MermaidDiagram";
import {
  compileAgentsMd,
  compileBlueprintForAgent,
  compileBlueprintToMarkdown,
  compileTasksMarkdown,
  stripMermaidFences,
} from "@/lib/markdown";
import { DEFAULT_MODEL_SMART, type RouterSettings } from "@/lib/settings";
import type {
  AgentTaskSprint,
  BlueprintDocument,
  CoreFeature,
} from "@/lib/schemas";

export interface PrdWorkspaceProps {
  blueprint: BlueprintDocument;
  onChange: (updated: BlueprintDocument) => void;
  onRefineSection: (sectionKey: string, instruction: string) => Promise<void>;
  onBackToHub: () => void;
  settings: RouterSettings;
  onSmartModelChange: (modelSmart: string) => void;
  onOpenSettings: () => void;
}

interface SectionDescriptor {
  key: string;
  label: string;
  description: string;
  kind: "text" | "textarea" | "mono" | "stringList" | "features" | "sprints";
}

function getSectionsForBlueprint(doc: BlueprintDocument): SectionDescriptor[] {
  const head: SectionDescriptor[] = [
    {
      key: "title",
      label: "Judul Blueprint",
      description: "Nama produk, aplikasi, atau game",
      kind: "text",
    },
    {
      key: "overview",
      label: "Overview",
      description: "Ringkasan masalah, tujuan, dan proposisi nilai",
      kind: "textarea",
    },
    {
      key: "targetUsers",
      label: "Target Users",
      description: "Segmen pengguna dan persona utama",
      kind: "stringList",
    },
  ];

  let domain: SectionDescriptor[] = [];
  if (doc.builderType === "app_prd") {
    domain = [
      {
        key: "domainSections.coreFeatures",
        label: "Core Features",
        description: "Fitur MVP & Post-MVP dengan acceptance criteria",
        kind: "features",
      },
      {
        key: "domainSections.mobileArchitectureAndOffline",
        label: "Mobile Architecture & Offline",
        description: "State management, offline sync, push & deep-links",
        kind: "textarea",
      },
      {
        key: "domainSections.dataModel",
        label: "Data Model",
        description: "Entitas lokal/cloud dan relasi skema",
        kind: "mono",
      },
      {
        key: "domainSections.monetizationAndCompliance",
        label: "Monetisasi & Kepatuhan GDPR",
        description: "Pricing, IAP/Ads, dan kontrol privasi data",
        kind: "textarea",
      },
    ];
  } else if (doc.builderType === "game_gdd") {
    domain = [
      {
        key: "domainSections.coreGameplayLoop",
        label: "Core Gameplay Loop",
        description: "Siklus inti bermain, kondisi menang/kalah, pacing",
        kind: "textarea",
      },
      {
        key: "domainSections.mechanicsAndControls",
        label: "Mechanics & Controls",
        description: "Aturan mekanik, input sentuh/keyboard, physics/grid",
        kind: "textarea",
      },
      {
        key: "domainSections.assetCatalog",
        label: "Asset Catalog",
        description: "Daftar sprite, UI kit, animasi, dan resolusi",
        kind: "mono",
      },
      {
        key: "domainSections.soundDesign",
        label: "Sound Design (SFX & BGM)",
        description: "Efek suara, musik latar, dan trigger audio",
        kind: "textarea",
      },
      {
        key: "domainSections.progressionAndMonetization",
        label: "Progression & Monetization",
        description: "Kurva kesulitan, ekonomi, ads, dan IAP kosmetik",
        kind: "textarea",
      },
    ];
  } else if (doc.builderType === "web_prd") {
    domain = [
      {
        key: "domainSections.copywritingWireframe",
        label: "Copywriting Wireframe",
        description: "Headline, subcopy, dan CTA per-section halaman",
        kind: "textarea",
      },
      {
        key: "domainSections.seoStrategy",
        label: "SEO Strategy & JSON-LD",
        description: "Meta tags, keyword target, dan structured data",
        kind: "mono",
      },
      {
        key: "domainSections.tailwindComponentArchitecture",
        label: "Tailwind Component Architecture",
        description: "Hirarki komponen UI, layout grid, dan responsivitas",
        kind: "mono",
      },
      {
        key: "domainSections.integrationsAndConversion",
        label: "Integrations & Conversion",
        description: "Form/WhatsApp CTA, analytics, email, dan payment link",
        kind: "textarea",
      },
    ];
  } else if (doc.builderType === "saas_prd") {
    domain = [
      {
        key: "domainSections.coreFeatures",
        label: "Core Features",
        description: "Fitur MVP & Post-MVP dengan acceptance criteria",
        kind: "features",
      },
      {
        key: "domainSections.multiTenantDatabaseSchema",
        label: "Multi-Tenant Database Schema",
        description: "Tabel, org_id, RLS policies, dan indeks",
        kind: "mono",
      },
      {
        key: "domainSections.rbacMatrix",
        label: "RBAC Matrix",
        description: "Tabel hak akses per role (Owner, Admin, Member, Viewer)",
        kind: "mono",
      },
      {
        key: "domainSections.authAndBillingSpec",
        label: "Auth & Billing Spec",
        description: "OAuth/Magic Link, org invites, dan webhook billing",
        kind: "textarea",
      },
      {
        key: "domainSections.apiEndpointsAndAnalytics",
        label: "API Endpoints & Analytics",
        description: "Daftar endpoint REST/RPC dan event tracking",
        kind: "mono",
      },
    ];
  }

  const tail: SectionDescriptor[] = [
    {
      key: "architectureMermaid",
      label: "Architecture Diagram (Mermaid)",
      description: "Diagram alur atau ERD dalam sintaks Mermaid",
      kind: "mono",
    },
    {
      key: "edgeCasesAndConstraints",
      label: "Edge Cases & Constraints",
      description: "Failure modes, batasan skala, dan keamanan",
      kind: "stringList",
    },
    {
      key: "agentTaskSprints",
      label: "AI Agent Task Sprints",
      description: "Checklist sprint bertahap siap eksekusi AI coding agent",
      kind: "sprints",
    },
  ];

  return [...head, ...domain, ...tail];
}

function slugifyTitle(title: string): string {
  const slug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "specforge-blueprint";
}

function getSectionValue(doc: BlueprintDocument, key: string): unknown {
  if (key.startsWith("domainSections.")) {
    const field = key.slice("domainSections.".length);
    return (doc.domainSections as Record<string, unknown>)[field];
  }
  return (doc as unknown as Record<string, unknown>)[key];
}

function setSectionValue(
  doc: BlueprintDocument,
  key: string,
  value: unknown
): BlueprintDocument {
  if (key.startsWith("domainSections.")) {
    const field = key.slice("domainSections.".length);
    return {
      ...doc,
      domainSections: {
        ...doc.domainSections,
        [field]: value,
      },
    } as BlueprintDocument;
  }
  return {
    ...doc,
    [key]: value,
  } as BlueprintDocument;
}

function extractTextContent(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractTextContent).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractTextContent(node.props.children);
  }
  return "";
}

export function PrdWorkspace({
  blueprint,
  onChange,
  onRefineSection,
  onBackToHub,
  settings,
  onSmartModelChange,
  onOpenSettings,
}: PrdWorkspaceProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    overview: true,
    "domainSections.coreFeatures": true,
    "domainSections.coreGameplayLoop": true,
    "domainSections.copywritingWireframe": true,
    agentTaskSprints: true,
  });
  const [refineInstructions, setRefineInstructions] = useState<
    Record<string, string>
  >({});
  const [refiningSection, setRefiningSection] = useState<string | null>(null);
  const [refineErrors, setRefineErrors] = useState<Record<string, string>>({});
  const [copiedMode, setCopiedMode] = useState<"markdown" | "agent" | null>(
    null
  );
  const [copiedSprintIdx, setCopiedSprintIdx] = useState<number | null>(null);
  const [mobileTab, setMobileTab] = useState<"editor" | "preview">("editor");

  const builderConfig = BUILDERS[blueprint.builderType];
  const theme = ACCENT_THEMES[builderConfig.accent];
  const sections = useMemo(
    () => getSectionsForBlueprint(blueprint),
    [blueprint]
  );

  const compiledMarkdown = useMemo(
    () => compileBlueprintToMarkdown(blueprint),
    [blueprint]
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

  function toggleSection(key: string) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function handleCopy(mode: "markdown" | "agent") {
    const content =
      mode === "agent"
        ? compileBlueprintForAgent(blueprint)
        : compiledMarkdown;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = content;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 2000);
    }
  }

  function handleDownload() {
    const blob = new Blob([compiledMarkdown], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slugifyTitle(blueprint.title)}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function handleDownloadZip() {
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    const mainDocName =
      blueprint.builderType === "game_gdd" ? "GDD.md" : "PRD.md";

    zip.file(mainDocName, compiledMarkdown);
    zip.file("TASKS.md", compileTasksMarkdown(blueprint));
    zip.file("AGENTS.md", compileAgentsMd(blueprint));

    const cleanMermaid = stripMermaidFences(blueprint.architectureMermaid);
    if (cleanMermaid) {
      zip.file("architecture.mmd", cleanMermaid);
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slugifyTitle(blueprint.title)}-blueprint.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function handleCopySprint(sprint: AgentTaskSprint, idx: number) {
    const promptText = [
      `Implement ${sprint.phase} for "${blueprint.title}" (${blueprint.builderType}):`,
      `Goal: ${sprint.goal}`,
      "",
      "Tasks:",
      ...sprint.tasks.map((t) => `- [ ] ${t}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedSprintIdx(idx);
      setTimeout(() => setCopiedSprintIdx(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  async function handleRefine(sectionKey: string) {
    const instruction = (refineInstructions[sectionKey] ?? "").trim();
    if (!instruction || refiningSection) return;

    setRefineErrors((prev) => {
      const next = { ...prev };
      delete next[sectionKey];
      return next;
    });
    setRefiningSection(sectionKey);

    try {
      await onRefineSection(sectionKey, instruction);
      setRefineInstructions((prev) => ({ ...prev, [sectionKey]: "" }));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Gagal merevisi section.";
      setRefineErrors((prev) => ({ ...prev, [sectionKey]: message }));
    } finally {
      setRefiningSection(null);
    }
  }

  function renderSectionEditor(sec: SectionDescriptor) {
    const value = getSectionValue(blueprint, sec.key);

    if (sec.kind === "text") {
      return (
        <input
          type="text"
          value={typeof value === "string" ? value : ""}
          onChange={(e) =>
            onChange(setSectionValue(blueprint, sec.key, e.target.value))
          }
          className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
        />
      );
    }

    if (sec.kind === "textarea" || sec.kind === "mono") {
      return (
        <textarea
          value={typeof value === "string" ? value : ""}
          onChange={(e) =>
            onChange(setSectionValue(blueprint, sec.key, e.target.value))
          }
          rows={6}
          spellCheck={sec.kind !== "mono"}
          className={`w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 leading-relaxed text-slate-900 ${
            sec.kind === "mono" ? "font-mono text-xs" : "text-sm"
          }`}
        />
      );
    }

    if (sec.kind === "stringList") {
      const list = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="space-y-2">
          {list.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <textarea
                value={item}
                rows={2}
                onChange={(e) => {
                  const next = [...list];
                  next[idx] = e.target.value;
                  onChange(setSectionValue(blueprint, sec.key, next));
                }}
                className="flex-1 resize-y rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
              />
              <button
                type="button"
                onClick={() => {
                  const next = list.filter((_, i) => i !== idx);
                  onChange(setSectionValue(blueprint, sec.key, next));
                }}
                aria-label="Hapus item"
                className="mt-1 flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChange(setSectionValue(blueprint, sec.key, [...list, ""]))
            }
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Item</span>
          </button>
        </div>
      );
    }

    if (sec.kind === "features") {
      const features = Array.isArray(value) ? (value as CoreFeature[]) : [];
      return (
        <div className="space-y-3">
          {features.map((feat, featIdx) => (
            <div
              key={featIdx}
              className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={feat.name}
                  onChange={(e) => {
                    const next = features.map((f, i) =>
                      i === featIdx ? { ...f, name: e.target.value } : f
                    );
                    onChange(setSectionValue(blueprint, sec.key, next));
                  }}
                  className="min-h-[36px] min-w-[160px] flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                />
                <div className="flex rounded-md border border-slate-300 bg-white p-0.5 text-xs font-medium">
                  {(["MVP", "Post-MVP"] as const).map((prio) => (
                    <button
                      key={prio}
                      type="button"
                      onClick={() => {
                        const next = features.map((f, i) =>
                          i === featIdx ? { ...f, priority: prio } : f
                        );
                        onChange(setSectionValue(blueprint, sec.key, next));
                      }}
                      className={`rounded px-2 py-0.5 transition-colors ${
                        feat.priority === prio
                          ? prio === "MVP"
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-slate-200 text-slate-900"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {prio}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = features.filter((_, i) => i !== featIdx);
                    onChange(setSectionValue(blueprint, sec.key, next));
                  }}
                  aria-label="Hapus fitur"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <textarea
                value={feat.userStory}
                rows={2}
                onChange={(e) => {
                  const next = features.map((f, i) =>
                    i === featIdx ? { ...f, userStory: e.target.value } : f
                  );
                  onChange(setSectionValue(blueprint, sec.key, next));
                }}
                className="w-full resize-y rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
              />

              <div className="space-y-1.5">
                {feat.acceptanceCriteria.map((crit, critIdx) => (
                  <div key={critIdx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={crit}
                      onChange={(e) => {
                        const nextCriteria = feat.acceptanceCriteria.map(
                          (c, ci) => (ci === critIdx ? e.target.value : c)
                        );
                        const next = features.map((f, i) =>
                          i === featIdx
                            ? { ...f, acceptanceCriteria: nextCriteria }
                            : f
                        );
                        onChange(setSectionValue(blueprint, sec.key, next));
                      }}
                      className="min-h-[34px] flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextCriteria = feat.acceptanceCriteria.filter(
                          (_, ci) => ci !== critIdx
                        );
                        const next = features.map((f, i) =>
                          i === featIdx
                            ? { ...f, acceptanceCriteria: nextCriteria }
                            : f
                        );
                        onChange(setSectionValue(blueprint, sec.key, next));
                      }}
                      aria-label="Hapus kriteria"
                      className="flex h-7 w-7 items-center justify-center rounded text-slate-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const next = features.map((f, i) =>
                      i === featIdx
                        ? {
                            ...f,
                            acceptanceCriteria: [...f.acceptanceCriteria, ""],
                          }
                        : f
                    );
                    onChange(setSectionValue(blueprint, sec.key, next));
                  }}
                  className="inline-flex min-h-[32px] items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900"
                >
                  <Plus className="h-3 w-3" />
                  <span>Tambah Kriteria</span>
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              const next: CoreFeature[] = [
                ...features,
                {
                  name: "Fitur Baru",
                  priority: "MVP",
                  userStory: "Sebagai pengguna, saya ingin...",
                  acceptanceCriteria: [""],
                },
              ];
              onChange(setSectionValue(blueprint, sec.key, next));
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Fitur</span>
          </button>
        </div>
      );
    }

    if (sec.kind === "sprints") {
      const sprints = Array.isArray(value) ? (value as AgentTaskSprint[]) : [];
      return (
        <div className="space-y-3">
          {sprints.map((sprint, sIdx) => (
            <div
              key={sIdx}
              className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={sprint.phase}
                  onChange={(e) => {
                    const next = sprints.map((sp, i) =>
                      i === sIdx ? { ...sp, phase: e.target.value } : sp
                    );
                    onChange(setSectionValue(blueprint, sec.key, next));
                  }}
                  className="min-h-[36px] flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => void handleCopySprint(sprint, sIdx)}
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:bg-slate-100"
                >
                  {copiedSprintIdx === sIdx ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-700" />
                      <span className="text-emerald-800">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy Phase</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = sprints.filter((_, i) => i !== sIdx);
                    onChange(setSectionValue(blueprint, sec.key, next));
                  }}
                  aria-label="Hapus sprint"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={sprint.goal}
                onChange={(e) => {
                  const next = sprints.map((sp, i) =>
                    i === sIdx ? { ...sp, goal: e.target.value } : sp
                  );
                  onChange(setSectionValue(blueprint, sec.key, next));
                }}
                placeholder="Goal sprint..."
                className="min-h-[34px] w-full rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800"
              />
              <div className="space-y-1.5">
                {sprint.tasks.map((task, tIdx) => (
                  <div key={tIdx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={task}
                      onChange={(e) => {
                        const nextTasks = sprint.tasks.map((t, ti) =>
                          ti === tIdx ? e.target.value : t
                        );
                        const next = sprints.map((sp, i) =>
                          i === sIdx ? { ...sp, tasks: nextTasks } : sp
                        );
                        onChange(setSectionValue(blueprint, sec.key, next));
                      }}
                      className="min-h-[34px] flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextTasks = sprint.tasks.filter(
                          (_, ti) => ti !== tIdx
                        );
                        const next = sprints.map((sp, i) =>
                          i === sIdx ? { ...sp, tasks: nextTasks } : sp
                        );
                        onChange(setSectionValue(blueprint, sec.key, next));
                      }}
                      aria-label="Hapus task"
                      className="flex h-7 w-7 items-center justify-center rounded text-slate-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const next = sprints.map((sp, i) =>
                      i === sIdx ? { ...sp, tasks: [...sp.tasks, ""] } : sp
                    );
                    onChange(setSectionValue(blueprint, sec.key, next));
                  }}
                  className="inline-flex min-h-[32px] items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900"
                >
                  <Plus className="h-3 w-3" />
                  <span>Tambah Task</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      );
    }

    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 lg:h-screen lg:overflow-hidden print:h-auto print:overflow-visible print:bg-white">
      {/* Glass Top Action Bar */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/80 px-4 py-2.5 backdrop-blur-md sm:px-6 print:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Kembali ke Hub</span>
          </button>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium ${theme.badge}`}
          >
            <BuilderIcon name={builderConfig.icon} className="h-3.5 w-3.5" />
            <span>{builderConfig.shortName}</span>
          </span>

          <h1 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
            {blueprint.title || "Blueprint Tanpa Judul"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Mobile View Switcher */}
          <div className="flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileTab("editor")}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                mobileTab === "editor"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-700"
              }`}
            >
              <PenLine className="h-3 w-3" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("preview")}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                mobileTab === "preview"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-700"
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>Preview</span>
            </button>
          </div>

          {/* Quick Model Switcher */}
          <div className="hidden min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 xl:flex">
            <Cpu className="h-3.5 w-3.5 shrink-0 text-slate-600" />
            <label htmlFor="workspace-smart-model" className="sr-only">
              Model AI Aktif
            </label>
            <select
              id="workspace-smart-model"
              value={settings.modelSmart || DEFAULT_MODEL_SMART}
              onChange={(e) => onSmartModelChange(e.target.value)}
              className="max-w-[140px] truncate bg-transparent text-xs font-medium text-slate-800"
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
            onClick={() => void handleCopy("agent")}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${theme.button}`}
          >
            {copiedMode === "agent" ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Tersalin untuk Agent</span>
              </>
            ) : (
              <>
                <Bot className="h-3.5 w-3.5" />
                <span>Copy for AI Agent</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleCopy("markdown")}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            {copiedMode === "markdown" ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                <span className="text-emerald-800">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-600" />
                <span className="hidden sm:inline">Copy Markdown</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-slate-600" />
            <span className="hidden sm:inline">Download .md</span>
          </button>

          <button
            type="button"
            onClick={() => void handleDownloadZip()}
            title="Download bundel ZIP (PRD.md, TASKS.md, AGENTS.md, architecture.mmd)"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            <FolderArchive className="h-3.5 w-3.5 text-slate-600" />
            <span className="hidden sm:inline">Export .zip</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print atau Simpan PDF"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5 text-slate-600" />
            <span className="hidden md:inline">PDF</span>
          </button>
        </div>
      </header>

      {/* Split-Screen Panels */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12 print:block">
        {/* Left Panel: Modular Editor */}
        <section
          aria-label="Editor Bagian Blueprint"
          className={`border-slate-200 bg-slate-50 lg:col-span-5 lg:block lg:overflow-y-auto lg:border-r print:hidden ${
            mobileTab === "editor" ? "block" : "hidden"
          }`}
        >
          <div className="space-y-3 p-4 sm:p-5">
            {sections.map((sec) => {
              const isOpen = Boolean(openSections[sec.key]);
              const isRefining = refiningSection === sec.key;
              const refineError = refineErrors[sec.key];

              return (
                <div
                  key={sec.key}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.key)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900">
                        {sec.label}
                      </div>
                      <div className="truncate text-xs text-slate-600">
                        {sec.description}
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-600" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-600" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-200 px-4 py-4">
                      {renderSectionEditor(sec)}

                      {/* Per-section AI Refine Bar */}
                      <div className="mt-4 border-t border-slate-200 pt-3">
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Wand2
                              className={`pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${theme.text}`}
                            />
                            <input
                              type="text"
                              value={refineInstructions[sec.key] ?? ""}
                              onChange={(e) =>
                                setRefineInstructions((prev) => ({
                                  ...prev,
                                  [sec.key]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  void handleRefine(sec.key);
                                }
                              }}
                              placeholder={`Revisi ${sec.label} dengan AI...`}
                              disabled={isRefining}
                              className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-500 disabled:opacity-60"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleRefine(sec.key)}
                            disabled={
                              isRefining ||
                              !(refineInstructions[sec.key] ?? "").trim()
                            }
                            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isRefining ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" />
                                <span>Merevisi...</span>
                              </>
                            ) : (
                              <span>Revisi AI</span>
                            )}
                          </button>
                        </div>
                        {refineError && (
                          <div className="mt-2 flex items-start gap-1.5 text-xs text-red-700">
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>{refineError}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Panel: Live Markdown & Mermaid Preview */}
        <section
          aria-label="Pratinjau Dokumen Blueprint"
          className={`bg-slate-100/70 lg:col-span-7 lg:block lg:overflow-y-auto print:block print:overflow-visible print:bg-white ${
            mobileTab === "preview" ? "block" : "hidden"
          }`}
        >
          <div className="mx-auto max-w-3xl p-4 sm:p-6 lg:p-8 print:p-0">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8 print:border-none print:p-0 print:shadow-none">
              <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  Pratinjau Dokumen Langsung
                </span>
                <span className="text-xs font-semibold text-slate-600">
                  {compiledMarkdown.split(/\s+/).filter(Boolean).length} kata
                </span>
              </div>

              <div className="prd-markdown">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({
                      className,
                      children,
                      ...props
                    }: ComponentPropsWithoutRef<"code">) {
                      const match = /language-(\w+)/.exec(className || "");
                      if (match?.[1] === "mermaid") {
                        const chart = extractTextContent(children).trim();
                        return <MermaidDiagram chart={chart} className="my-4" />;
                      }
                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    },
                  }}
                >
                  {compiledMarkdown}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
