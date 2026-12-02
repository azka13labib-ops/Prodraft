import { NextResponse } from "next/server";
import type { z } from "zod";
import {
  MODEL_SMART,
  MissingCredentialsError,
  extractRouterOverrides,
  generateStructured,
  getBuilderGeneratePrompt,
  stripMermaidFences,
} from "@/lib/ai";
import {
  BLUEPRINT_SCHEMA_BY_TYPE,
  GenerateRequestSchema,
  type BlueprintDocument,
} from "@/lib/schemas";

function resolveWizardMeta(wizardData: Record<string, unknown>): {
  language: string;
  agentMode: string;
} {
  const rawLang =
    (typeof wizardData.language === "string" && wizardData.language) ||
    (typeof wizardData.bahasa === "string" && wizardData.bahasa) ||
    (typeof wizardData.mode_bahasa === "object" &&
    wizardData.mode_bahasa &&
    "language" in wizardData.mode_bahasa
      ? String((wizardData.mode_bahasa as { language?: unknown }).language ?? "")
      : "") ||
    "Bahasa Indonesia";

  const rawMode =
    (typeof wizardData.agentMode === "string" && wizardData.agentMode) ||
    (typeof wizardData.mode === "string" && wizardData.mode) ||
    (typeof wizardData.mode_bahasa === "object" &&
    wizardData.mode_bahasa &&
    "agentMode" in wizardData.mode_bahasa
      ? String((wizardData.mode_bahasa as { agentMode?: unknown }).agentMode ?? "")
      : "") ||
    "Standard Production";

  return {
    language: rawLang || "Bahasa Indonesia",
    agentMode: rawMode || "Standard Production",
  };
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = GenerateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 }
    );
  }

  const { builderType, wizardData } = parsed.data;
  const overrides = extractRouterOverrides(req);
  const { language, agentMode } = resolveWizardMeta(wizardData);
  const schema = BLUEPRINT_SCHEMA_BY_TYPE[
    builderType
  ] as unknown as z.ZodType<BlueprintDocument>;

  try {
    const blueprint = await generateStructured({
      model: MODEL_SMART,
      schema,
      system: getBuilderGeneratePrompt(builderType, language, agentMode),
      prompt: `Wizard Configuration:\n${JSON.stringify(wizardData, null, 2)}\n\nGenerate the complete, developer-ready blueprint JSON.`,
      temperature: 0.3,
      overrides,
    });

    const sanitized = {
      ...blueprint,
      architectureMermaid: stripMermaidFences(blueprint.architectureMermaid),
    };

    return NextResponse.json(sanitized, { status: 200 });
  } catch (err) {
    if (err instanceof MissingCredentialsError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    const message =
      err instanceof Error ? err.message : "Gagal menghasilkan blueprint.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
