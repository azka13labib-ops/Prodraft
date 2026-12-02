import type { BuilderType } from "@/lib/schemas";

export type BuilderAccent = "indigo" | "blue" | "purple" | "cyan";

export type StepType =
  | "card-single"
  | "card-multi"
  | "hybrid-start"
  | "reference-input"
  | "dual-select"
  | "review";

export interface WizardOption {
  id: string;
  title: string;
  description: string;
  icon?: string;
  badge?: string;
  examples?: string;
  group?: string;
}

export interface SecondarySectionConfig {
  id: string;
  title: string;
  subtitle?: string;
  options: WizardOption[];
}

export interface ReferenceInputConfig {
  urlLabel: string;
  urlPlaceholder: string;
  nameLabel: string;
  namePlaceholder: string;
  ideaLabel: string;
  ideaPlaceholder: string;
}

export interface WizardStepConfig {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  type: StepType;
  aiRecommend?: boolean;
  allowCustomNotes?: boolean;
  customNotesPlaceholder?: string;
  options?: WizardOption[];
  secondarySection?: SecondarySectionConfig;
  referenceConfig?: ReferenceInputConfig;
}

export interface BuilderConfig {
  type: BuilderType;
  codeTag: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  ctaLabel: string;
  accent: BuilderAccent;
  icon: string;
  steps: WizardStepConfig[];
}

export interface AccentTheme {
  text: string;
  bgSoft: string;
  border: string;
  borderHover: string;
  ring: string;
  badge: string;
  button: string;
  dot: string;
}

export const ACCENT_THEMES: Record<BuilderAccent, AccentTheme> = {
  indigo: {
    text: "text-indigo-700",
    bgSoft: "bg-indigo-50",
    border: "border-indigo-300",
    borderHover: "hover:border-indigo-400",
    ring: "ring-indigo-600/20",
    badge: "border-indigo-200 bg-indigo-50 text-indigo-800",
    button: "bg-indigo-600 hover:bg-indigo-700 text-white",
    dot: "bg-indigo-600",
  },
  blue: {
    text: "text-blue-700",
    bgSoft: "bg-blue-50",
    border: "border-blue-300",
    borderHover: "hover:border-blue-400",
    ring: "ring-blue-600/20",
    badge: "border-blue-200 bg-blue-50 text-blue-800",
    button: "bg-blue-600 hover:bg-blue-700 text-white",
    dot: "bg-blue-600",
  },
  purple: {
    text: "text-purple-700",
    bgSoft: "bg-purple-50",
    border: "border-purple-300",
    borderHover: "hover:border-purple-400",
    ring: "ring-purple-600/20",
    badge: "border-purple-200 bg-purple-50 text-purple-800",
    button: "bg-purple-600 hover:bg-purple-700 text-white",
    dot: "bg-purple-600",
  },
  cyan: {
    text: "text-cyan-800",
    bgSoft: "bg-cyan-50",
    border: "border-cyan-300",
    borderHover: "hover:border-cyan-400",
    ring: "ring-cyan-700/20",
    badge: "border-cyan-200 bg-cyan-50 text-cyan-900",
    button: "bg-cyan-700 hover:bg-cyan-800 text-white",
    dot: "bg-cyan-700",
  },
};
