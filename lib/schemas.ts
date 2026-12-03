import { z } from "zod";

export const BUILDER_TYPES = [
  "app_prd",
  "game_gdd",
  "web_prd",
  "saas_prd",
] as const;

export type BuilderType = (typeof BUILDER_TYPES)[number];

// --- Fetch Reference ---
export const FetchReferenceRequestSchema = z.object({
  url: z
    .string()
    .trim()
    .url("Masukkan URL yang valid (contoh: https://example.com)."),
  builderType: z.enum(BUILDER_TYPES),
});

export type FetchReferenceRequest = z.infer<typeof FetchReferenceRequestSchema>;

export const FetchReferenceResponseSchema = z.object({
  appName: z.string(),
  summary: z.string(),
  keyFeatures: z.array(z.string()),
  targetAudience: z.string(),
  uiStyleNotes: z.string(),
});

export type FetchReferenceResponse = z.infer<
  typeof FetchReferenceResponseSchema
>;

// --- AI Recommend ---
export const RecommendOptionSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
});

export const RecommendRequestSchema = z.object({
  builderType: z.enum(BUILDER_TYPES),
  currentStepId: z.string().min(1),
  currentStepOptions: z.array(RecommendOptionSchema).min(1),
  previousAnswers: z.record(z.string(), z.unknown()).default({}),
});

export type RecommendRequest = z.infer<typeof RecommendRequestSchema>;

export const RecommendResponseSchema = z.object({
  recommendedIds: z.array(z.string()).min(1).max(2),
  reason: z.string(),
});

export type RecommendResponse = z.infer<typeof RecommendResponseSchema>;

// --- Shared Blueprint Sections ---
export const CoreFeatureSchema = z.object({
  name: z.string(),
  priority: z.enum(["MVP", "Post-MVP"]),
  userStory: z.string(),
  acceptanceCriteria: z.array(z.string()),
});

export type CoreFeature = z.infer<typeof CoreFeatureSchema>;

export const AgentTaskSprintSchema = z.object({
  phase: z.string(),
  goal: z.string(),
  tasks: z.array(z.string()),
});

export type AgentTaskSprint = z.infer<typeof AgentTaskSprintSchema>;

export const SharedBlueprintFields = {
  title: z.string(),
  builderType: z.enum(BUILDER_TYPES),
  language: z.string(),
  agentMode: z.string(),
  overview: z.string(),
  targetUsers: z.array(z.string()),
  architectureMermaid: z.string(),
  edgeCasesAndConstraints: z.array(z.string()),
  agentTaskSprints: z.array(AgentTaskSprintSchema),
};

// --- Domain-Specific Sections ---
export const AppDomainSectionsSchema = z.object({
  coreFeatures: z.array(CoreFeatureSchema),
  mobileArchitectureAndOffline: z.string(),
  dataModel: z.string(),
  monetizationAndCompliance: z.string(),
});

export type AppDomainSections = z.infer<typeof AppDomainSectionsSchema>;

export const GameDomainSectionsSchema = z.object({
  coreGameplayLoop: z.string(),
  mechanicsAndControls: z.string(),
  assetCatalog: z.string(),
  soundDesign: z.string(),
  progressionAndMonetization: z.string(),
});

export type GameDomainSections = z.infer<typeof GameDomainSectionsSchema>;

export const WebDomainSectionsSchema = z.object({
  copywritingWireframe: z.string(),
  seoStrategy: z.string(),
  tailwindComponentArchitecture: z.string(),
  integrationsAndConversion: z.string(),
});

export type WebDomainSections = z.infer<typeof WebDomainSectionsSchema>;

export const SaasDomainSectionsSchema = z.object({
  coreFeatures: z.array(CoreFeatureSchema),
  multiTenantDatabaseSchema: z.string(),
  rbacMatrix: z.string(),
  authAndBillingSpec: z.string(),
  apiEndpointsAndAnalytics: z.string(),
});

export type SaasDomainSections = z.infer<typeof SaasDomainSectionsSchema>;

export const DOMAIN_SECTION_SCHEMAS = {
  app_prd: AppDomainSectionsSchema,
  game_gdd: GameDomainSectionsSchema,
  web_prd: WebDomainSectionsSchema,
  saas_prd: SaasDomainSectionsSchema,
} as const;

// Concrete Blueprint Schemas per builder
export const AppBlueprintSchema = z.object({
  ...SharedBlueprintFields,
  builderType: z.literal("app_prd"),
  domainSections: AppDomainSectionsSchema,
});

export const GameBlueprintSchema = z.object({
  ...SharedBlueprintFields,
  builderType: z.literal("game_gdd"),
  domainSections: GameDomainSectionsSchema,
});

export const WebBlueprintSchema = z.object({
  ...SharedBlueprintFields,
  builderType: z.literal("web_prd"),
  domainSections: WebDomainSectionsSchema,
});

export const SaasBlueprintSchema = z.object({
  ...SharedBlueprintFields,
  builderType: z.literal("saas_prd"),
  domainSections: SaasDomainSectionsSchema,
});

export const BlueprintSchema = z.discriminatedUnion("builderType", [
  AppBlueprintSchema,
  GameBlueprintSchema,
  WebBlueprintSchema,
  SaasBlueprintSchema,
]);

export type BlueprintDocument = z.infer<typeof BlueprintSchema>;

export const BLUEPRINT_SCHEMA_BY_TYPE = {
  app_prd: AppBlueprintSchema,
  game_gdd: GameBlueprintSchema,
  web_prd: WebBlueprintSchema,
  saas_prd: SaasBlueprintSchema,
} as const;

// --- Generate Request ---
export const GenerateRequestSchema = z.object({
  builderType: z.enum(BUILDER_TYPES),
  wizardData: z.record(z.string(), z.unknown()),
  customSystemPrompt: z.string().trim().optional(),
});

export type GenerateRequest = z.infer<typeof GenerateRequestSchema>;

// --- Refine Request ---
export const RefineRequestSchema = z.object({
  builderType: z.enum(BUILDER_TYPES),
  sectionKey: z.string().min(1),
  currentContent: z.unknown(),
  instruction: z.string().trim().min(2, "Masukkan instruksi revisi."),
  fullContext: z.string().default(""),
});

export type RefineRequest = z.infer<typeof RefineRequestSchema>;

// --- History Entry ---
export interface BlueprintHistoryItem {
  id: string;
  createdAt: string;
  updatedAt: string;
  blueprint: BlueprintDocument;
  wizardData?: Record<string, unknown>;
}
