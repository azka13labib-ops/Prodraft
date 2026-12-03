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
    bgSoft: "bg-indigo-50/80",
    border: "border-indigo-300",
    borderHover: "hover:border-indigo-300",
    ring: "ring-indigo-600/20",
    badge: "border-indigo-200 bg-indigo-50 text-indigo-800",
    button: "bg-indigo-600 hover:bg-indigo-700 text-white",
    dot: "bg-indigo-600",
  },
  blue: {
    text: "text-indigo-700",
    bgSoft: "bg-indigo-50/80",
    border: "border-indigo-300",
    borderHover: "hover:border-indigo-300",
    ring: "ring-indigo-600/20",
    badge: "border-indigo-200 bg-indigo-50 text-indigo-800",
    button: "bg-indigo-600 hover:bg-indigo-700 text-white",
    dot: "bg-indigo-600",
  },
  purple: {
    text: "text-indigo-700",
    bgSoft: "bg-indigo-50/80",
    border: "border-indigo-300",
    borderHover: "hover:border-indigo-300",
    ring: "ring-indigo-600/20",
    badge: "border-indigo-200 bg-indigo-50 text-indigo-800",
    button: "bg-indigo-600 hover:bg-indigo-700 text-white",
    dot: "bg-indigo-600",
  },
  cyan: {
    text: "text-indigo-700",
    bgSoft: "bg-indigo-50/80",
    border: "border-indigo-300",
    borderHover: "hover:border-indigo-300",
    ring: "ring-indigo-600/20",
    badge: "border-indigo-200 bg-indigo-50 text-indigo-800",
    button: "bg-indigo-600 hover:bg-indigo-700 text-white",
    dot: "bg-indigo-600",
  },
};
