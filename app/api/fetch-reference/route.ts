import { NextResponse } from "next/server";
import {
  MODEL_FAST,
  MissingCredentialsError,
  SYSTEM_PROMPTS,
  extractRouterOverrides,
  generateStructured,
} from "@/lib/ai";
import {
  FetchReferenceRequestSchema,
  FetchReferenceResponseSchema,
} from "@/lib/schemas";

function extractHtmlMetadataAndText(html: string): {
  title: string;
  description: string;
  visibleText: string;
} {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch?.[1]?.replace(/\s+/g, " ").trim() ?? "";

  const metaDescMatch =
    html.match(
      /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["'][^>]*>/i
    ) ??
    html.match(
      /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["'][^>]*>/i
    ) ??
    html.match(
      /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["'][^>]*>/i
    );
  const description = metaDescMatch?.[1]?.replace(/\s+/g, " ").trim() ?? "";

  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 4000);

  return { title, description, visibleText: stripped };
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = FetchReferenceRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "URL tidak valid." },
      { status: 400 }
    );
  }

  const { url, builderType } = parsed.data;
  const overrides = extractRouterOverrides(req);

  let html = "";
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9,id;q=0.8",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          error: `Situs mengembalikan status HTTP ${res.status}. Silakan tempel ringkasan ide atau deskripsi manual di bawah.`,
        },
        { status: 422 }
      );
    }

    html = await res.text();
  } catch (err) {
    const reason =
      err instanceof Error && err.name === "TimeoutError"
        ? "Koneksi timeout (8 detik)"
        : "Situs memblokir akses scraping atau tidak dapat dijangkau";
    return NextResponse.json(
      {
        error: `${reason}. Tidak masalah—silakan tulis deskripsi singkat referensinya secara manual di bawah.`,
      },
      { status: 422 }
    );
  }

  const { title, description, visibleText } = extractHtmlMetadataAndText(html);
  if (!title && !description && visibleText.length < 40) {
    return NextResponse.json(
      {
        error:
          "Konten halaman tidak terbaca (kemungkinan butuh JavaScript / anti-bot). Silakan tulis deskripsi singkat referensinya secara manual.",
      },
      { status: 422 }
    );
  }

  try {
    const summary = await generateStructured({
      model: MODEL_FAST,
      schema: FetchReferenceResponseSchema,
      system: SYSTEM_PROMPTS.fetchReference,
      prompt: [
        `Builder Type: ${builderType}`,
        `Source URL: ${url}`,
        `Page Title: ${title || "N/A"}`,
        `Meta Description: ${description || "N/A"}`,
        `Visible Content:\n${visibleText}`,
      ].join("\n\n"),
      temperature: 0.2,
      overrides,
    });

    return NextResponse.json(summary, { status: 200 });
  } catch (err) {
    if (err instanceof MissingCredentialsError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    const message =
      err instanceof Error
        ? err.message
        : "Gagal menganalisis konten link dengan AI.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
