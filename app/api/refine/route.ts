import { NextResponse } from "next/server";
import { z } from "zod";
import {
  MODEL_SMART,
  MissingCredentialsError,
  SYSTEM_PROMPTS,
  extractRouterOverrides,
  generateStructured,
  stripMermaidFences,
} from "@/lib/ai";
import {
  BLUEPRINT_SCHEMA_BY_TYPE,
  DOMAIN_SECTION_SCHEMAS,
  RefineRequestSchema,
} from "@/lib/schemas";

function resolveSectionSchema(
  builderType: keyof typeof BLUEPRINT_SCHEMA_BY_TYPE,
  sectionKey: string
): z.ZodType | null {
  if (sectionKey.startsWith("domainSections.")) {
    const domainField = sectionKey.slice("domainSections.".length);
    const domainShape = DOMAIN_SECTION_SCHEMAS[builderType].shape as Record<
      string,
      z.ZodType | undefined
    >;
    return domainShape[domainField] ?? null;
  }

  const rootShape = BLUEPRINT_SCHEMA_BY_TYPE[builderType].shape as Record<
    string,
    z.ZodType | undefined
  >;
  return rootShape[sectionKey] ?? null;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = RefineRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 }
    );
  }

  const { builderType, sectionKey, currentContent, instruction, fullContext } =
    parsed.data;
  const overrides = extractRouterOverrides(req);

  const sectionSchema = resolveSectionSchema(builderType, sectionKey);
  if (!sectionSchema) {
    return NextResponse.json(
      { error: `Unknown section "${sectionKey}" for builder "${builderType}".` },
      { status: 400 }
    );
  }

  const responseSchema = z.object({
    updatedContent: sectionSchema,
  });

  const serializedCurrent =
    typeof currentContent === "string"
      ? currentContent
      : JSON.stringify(currentContent, null, 2);

  try {
    const result = await generateStructured({
      model: MODEL_SMART,
      schema: responseSchema,
      system: SYSTEM_PROMPTS.refine,
      prompt: [
        `Builder Type: ${builderType}`,
        `Target Section: ${sectionKey}`,
        fullContext ? `Blueprint Context:\n${fullContext}` : "",
        `Current Section Content:\n${serializedCurrent}`,
        `Revision Instruction:\n${instruction}`,
      ]
        .filter(Boolean)
        .join("\n\n"),
      temperature: 0.3,
      overrides,
    });

    const updatedContent =
      sectionKey === "architectureMermaid" &&
      typeof result.updatedContent === "string"
        ? stripMermaidFences(result.updatedContent)
        : result.updatedContent;

    return NextResponse.json({ sectionKey, updatedContent }, { status: 200 });
  } catch (err) {
    if (err instanceof MissingCredentialsError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    const message =
      err instanceof Error ? err.message : "Gagal merevisi section blueprint.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
