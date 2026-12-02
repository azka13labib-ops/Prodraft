import { createOpenAI } from "@ai-sdk/openai";
import { generateText, Output } from "ai";
import { z } from "zod";
import type { BuilderType } from "@/lib/schemas";

export const MODEL_FAST = process.env.MODEL_FAST || "gemini-2.5-flash";
export const MODEL_SMART = process.env.MODEL_SMART || "claude-sonnet-4";

export interface RouterOverrides {
  baseURL?: string;
  apiKey?: string;
  model?: string;
}

export class MissingCredentialsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MissingCredentialsError";
  }
}

export function extractRouterOverrides(req: Request): RouterOverrides {
  const baseURL = req.headers.get("x-router-base-url")?.trim() || undefined;
  const apiKey = req.headers.get("x-router-api-key")?.trim() || undefined;
  const model = req.headers.get("x-router-model")?.trim() || undefined;
  return { baseURL, apiKey, model };
}

function getClient(overrides?: RouterOverrides) {
  const baseURL = overrides?.baseURL?.trim() || process.env.ROUTER_BASE_URL?.trim();
  const apiKey = overrides?.apiKey?.trim() || process.env.ROUTER_API_KEY?.trim();

  if (!baseURL || !apiKey) {
    const missing = [
      !baseURL && "Base URL (ROUTER_BASE_URL)",
      !apiKey && "API Key (ROUTER_API_KEY)",
    ]
      .filter(Boolean)
      .join(" and ");
    throw new MissingCredentialsError(
      `Kredensial AI router belum dikonfigurasi (${missing}). Buka Settings (ikon gear) atau isi .env.local.`
    );
  }

  return createOpenAI({ baseURL, apiKey });
}

export function stripMermaidFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:mermaid)?\s*\r?\n?/i, "")
    .replace(/\r?\n?```\s*$/i, "")
    .trim();
}

function extractJson(text: string): string {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*\r?\n?([\s\S]*?)\r?\n?```/i);
  if (fenceMatch?.[1]) {
    return fenceMatch[1].trim();
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return trimmed;
}

function describeSchema(schema: z.ZodType): string {
  try {
    return JSON.stringify(z.toJSONSchema(schema), null, 2);
  } catch {
    return "Return a JSON object matching the requested fields.";
  }
}

export interface GenerateStructuredOptions<T> {
  model: string;
  schema: z.ZodType<T>;
  system: string;
  prompt: string;
  temperature?: number;
  overrides?: RouterOverrides;
}

/**
 * Generates structured output using AI SDK v7 `Output.object`, falling back to
 * plain-text JSON extraction + Zod validation if the router rejects strict schemas.
 */
export async function generateStructured<T>({
  model,
  schema,
  system,
  prompt,
  temperature = 0.3,
  overrides,
}: GenerateStructuredOptions<T>): Promise<T> {
  const client = getClient(overrides);
  const resolvedModel = overrides?.model?.trim() || model;
  const chatModel = client.chat(resolvedModel);

  try {
    const result = await generateText({
      model: chatModel,
      output: Output.object({ schema }),
      system,
      prompt,
      temperature,
    });
    return schema.parse(result.output);
  } catch (primaryError) {
    const schemaHint = describeSchema(schema);
    const fallbackResult = await generateText({
      model: chatModel,
      system: `${system}\n\nRespond with ONLY valid JSON (no markdown fences, no commentary) conforming to this JSON Schema:\n${schemaHint}`,
      prompt,
      temperature,
    });

    const jsonText = extractJson(fallbackResult.text);
    try {
      const parsed: unknown = JSON.parse(jsonText);
      return schema.parse(parsed);
    } catch (fallbackError) {
      const primaryMsg =
        primaryError instanceof Error ? primaryError.message : String(primaryError);
      const fallbackMsg =
        fallbackError instanceof Error ? fallbackError.message : String(fallbackError);
      throw new Error(
        `Structured generation failed. Primary: ${primaryMsg}. Fallback: ${fallbackMsg}`
      );
    }
  }
}

const BUILDER_ROLE_CONTEXT: Record<BuilderType, string> = {
  app_prd: `You are a Principal Mobile Product Architect & Staff Mobile Engineer.
Write an engineering-ready Mobile App PRD with concrete offline-first/sync strategy, state management, local storage/DB schema, push/deep-link flows, IAP/Ads/monetization, and GDPR compliance.`,

  game_gdd: `You are a Principal Game Designer & Lead Gameplay Engineer.
Write a production-ready 2D/Casual Game Design Document (GDD) tailored for AI coding agents (Godot/Phaser/Canvas/Unity). Detail the core gameplay loop, input/controls, concrete sprite/UI/animation asset catalog, SFX/BGM audio cues, and progression/monetization economy.`,

  web_prd: `You are a Principal Conversion Copywriter, SEO Architect & Staff Frontend Engineer.
Write a developer-ready Website PRD with section-by-section copywriting wireframe (Hero, Social Proof, Features, Pricing, FAQ, CTA), technical SEO + JSON-LD schema strategy, Tailwind component architecture, and conversion integrations.`,

  saas_prd: `You are a Principal SaaS Architect & Staff Full-Stack Engineer.
Write a production-grade SaaS PRD with multi-tenant data isolation (org_id / RLS / subdomain routing), RBAC permissions matrix (Markdown table), auth & billing webhook architecture, and concrete REST/RPC API endpoints + analytics events.`,
};

export function getBuilderGeneratePrompt(
  builderType: BuilderType,
  language: string,
  agentMode: string
): string {
  const isIndonesian = language.toLowerCase().includes("indo");
  const langInstruction = isIndonesian
    ? "Write ALL prose, headings, user stories, acceptance criteria, tables, and task sprints in clear, natural, technical Indonesian (Bahasa Indonesia)."
    : "Write ALL prose, headings, user stories, acceptance criteria, tables, and task sprints in clear, concise technical English.";

  const depthInstruction = agentMode.toLowerCase().includes("lite")
    ? "Mode: LITE / FAST PROTOTYPE. Keep specifications lean, focused strictly on MVP, with 2-3 tight agent task sprints."
    : agentMode.toLowerCase().includes("deep")
      ? "Mode: DEEP AGENT SPEC. Provide exhaustive technical detail, exact field types, edge cases, failure recovery, and 4-5 granular AI coding agent task sprints."
      : "Mode: STANDARD PRODUCTION. Provide balanced, production-ready specifications with clear acceptance criteria and 3-4 actionable AI coding agent task sprints.";

  return `${BUILDER_ROLE_CONTEXT[builderType]}

${langInstruction}
${depthInstruction}

Rules:
- Avoid marketing fluff and generic buzzwords. Be concrete and immediately executable by AI coding agents (Cursor, Claude Code, Antigravity, OpenCode).
- Set \`builderType\` to "${builderType}", \`language\` to "${language}", and \`agentMode\` to "${agentMode}".
- For \`architectureMermaid\`, output ONLY valid Mermaid \`flowchart TD\` or \`erDiagram\` syntax with NO markdown code fences (\`\`\`). Use simple alphanumeric node IDs and double-quoted labels for any text with spaces/punctuation.
- For \`agentTaskSprints\`, break implementation into ordered phases (e.g., Phase 1: Setup & Schema, Phase 2: Core Logic, Phase 3: UI & Polish) with concrete file-level or feature-level checklist tasks.`;
}

export const SYSTEM_PROMPTS = {
  fetchReference: `You are a Senior Product Analyst.
Analyze the scraped webpage/app store text and extract a clean, structured product reference summary:
- appName: concise product/app/game name
- summary: 2-3 sentence factual summary of what it does and its core value
- keyFeatures: 4-6 concrete core features observed
- targetAudience: who uses it
- uiStyleNotes: visual/UX patterns or layout style observed or inferred from the copy`,

  recommend: `You are a Principal Technical Architect advising a founder in a PRD/GDD wizard.
Given the user's previous wizard choices and the options for the current step, recommend the best 1 or 2 option IDs.
- Only return IDs that exist verbatim in \`currentStepOptions\`.
- Provide a sharp, 1-sentence technical rationale in Indonesian explaining why those option(s) fit the previous choices.`,

  refine: `You are a Principal Product Architect revising a single section of an existing PRD/GDD blueprint.
- Apply the user's revision instruction precisely while staying consistent with the rest of the blueprint context and language.
- Be concrete and technical; avoid fluff.
- Return \`updatedContent\` in the exact type/structure of the target section.
- If updating \`architectureMermaid\`, output ONLY valid Mermaid syntax with NO markdown code fences (\`\`\`).`,
} as const;
