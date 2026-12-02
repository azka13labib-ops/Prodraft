import { NextResponse } from "next/server";
import {
  MODEL_FAST,
  MissingCredentialsError,
  SYSTEM_PROMPTS,
  extractRouterOverrides,
  generateStructured,
} from "@/lib/ai";
import {
  RecommendRequestSchema,
  RecommendResponseSchema,
} from "@/lib/schemas";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = RecommendRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 }
    );
  }

  const { builderType, currentStepId, currentStepOptions, previousAnswers } =
    parsed.data;
  const overrides = extractRouterOverrides(req);

  const validIds = new Set(currentStepOptions.map((o) => o.id));
  const optionsText = currentStepOptions
    .map((o) => `- id: "${o.id}" | title: "${o.title}" | desc: ${o.description}`)
    .join("\n");

  try {
    const result = await generateStructured({
      model: MODEL_FAST,
      schema: RecommendResponseSchema,
      system: SYSTEM_PROMPTS.recommend,
      prompt: [
        `Builder Type: ${builderType}`,
        `Current Step ID: ${currentStepId}`,
        `Previous Wizard Answers:\n${JSON.stringify(previousAnswers, null, 2)}`,
        `Available Options for "${currentStepId}":\n${optionsText}`,
        `Select 1-2 best option IDs from the list above and give a concise 1-sentence reason in Indonesian.`,
      ].join("\n\n"),
      temperature: 0.2,
      overrides,
    });

    const filteredIds = result.recommendedIds.filter((id) => validIds.has(id));
    const recommendedIds =
      filteredIds.length > 0 ? filteredIds : [currentStepOptions[0].id];

    return NextResponse.json(
      { recommendedIds, reason: result.reason },
      { status: 200 }
    );
  } catch (err) {
    if (err instanceof MissingCredentialsError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    const message =
      err instanceof Error
        ? err.message
        : "Gagal menghasilkan rekomendasi AI.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
