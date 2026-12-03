import { createOpenAI } from "@ai-sdk/openai";
import { generateText, Output } from "ai";
import { z } from "zod";

export {
  BUILDER_ROLE_PROMPTS,
  SYSTEM_PROMPTS,
  getBuilderGeneratePrompt,
  resolveWizardMeta,
} from "@/lib/prompts";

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
