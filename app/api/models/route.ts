import { NextResponse } from "next/server";
import { z } from "zod";

const ModelsRequestSchema = z.object({
  baseURL: z
    .string()
    .trim()
    .min(1, "Router Base URL is required.")
    .url("Please enter a valid URL (e.g. http://localhost:20128/v1)."),
  apiKey: z.string().trim().min(1, "API Key is required."),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = ModelsRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 }
    );
  }

  const cleanBaseUrl = parsed.data.baseURL.replace(/\/+$/, "");
  const endpoint = `${cleanBaseUrl}/models`;

  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${parsed.data.apiKey}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      return NextResponse.json(
        {
          error: `Router returned HTTP ${response.status}${text ? `: ${text.slice(0, 160)}` : ""}`,
        },
        { status: 502 }
      );
    }

    const json = (await response.json()) as {
      data?: Array<{ id?: unknown }>;
      models?: Array<string | { id?: unknown }>;
    };

    const rawList: string[] = [];
    if (Array.isArray(json.data)) {
      for (const item of json.data) {
        if (typeof item?.id === "string" && item.id.trim()) {
          rawList.push(item.id.trim());
        }
      }
    } else if (Array.isArray(json.models)) {
      for (const item of json.models) {
        if (typeof item === "string" && item.trim()) {
          rawList.push(item.trim());
        } else if (typeof item === "object" && item && typeof item.id === "string" && item.id.trim()) {
          rawList.push(item.id.trim());
        }
      }
    }

    const models = Array.from(new Set(rawList)).sort((a, b) =>
      a.localeCompare(b)
    );

    if (models.length === 0) {
      return NextResponse.json(
        { error: "Connected to router, but no models were returned." },
        { status: 502 }
      );
    }

    return NextResponse.json({ models }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.name === "TimeoutError"
          ? "Connection timed out after 10s. Check that your router is running."
          : err.message
        : "Failed to connect to router.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
