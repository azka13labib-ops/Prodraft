import { NextResponse } from "next/server";
import type { z } from "zod";
import {
  MODEL_SMART,
  MissingCredentialsError,
  extractRouterOverrides,
  generateStructured,
  getBuilderGeneratePrompt,
  resolveWizardMeta,
  stripMermaidFences,
} from "@/lib/ai";
import {
  BLUEPRINT_SCHEMA_BY_TYPE,
  GenerateRequestSchema,
  type BlueprintDocument,
} from "@/lib/schemas";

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

  const { builderType, wizardData, customSystemPrompt } = parsed.data;
  const overrides = extractRouterOverrides(req);
  const { language, agentMode } = resolveWizardMeta(wizardData);
  const schema = BLUEPRINT_SCHEMA_BY_TYPE[
    builderType
  ] as unknown as z.ZodType<BlueprintDocument>;
  const systemPrompt =
    customSystemPrompt && customSystemPrompt.trim().length > 20
      ? customSystemPrompt.trim()
      : getBuilderGeneratePrompt(builderType, language, agentMode);

  try {
    const blueprint = await generateStructured({
      model: MODEL_SMART,
      schema,
      system: systemPrompt,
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
