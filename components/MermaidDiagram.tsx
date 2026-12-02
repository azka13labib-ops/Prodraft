"use client";

import { useEffect, useId, useRef, useState } from "react";
import mermaid from "mermaid";
import { AlertTriangle, ChevronDown, ChevronRight } from "lucide-react";

export interface MermaidDiagramProps {
  chart: string;
  className?: string;
}

let mermaidInitialized = false;

function ensureMermaidInitialized() {
  if (mermaidInitialized) return;
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    securityLevel: "loose",
    fontFamily:
      'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    themeVariables: {
      background: "#ffffff",
      primaryColor: "#eff6ff",
      primaryTextColor: "#0f172a",
      primaryBorderColor: "#3b82f6",
      lineColor: "#475569",
      secondaryColor: "#f1f5f9",
      tertiaryColor: "#f8fafc",
      nodeBorder: "#94a3b8",
      clusterBkg: "#f8fafc",
      clusterBorder: "#cbd5e1",
      edgeLabelBackground: "#ffffff",
      textColor: "#0f172a",
    },
  });
  mermaidInitialized = true;
}

function cleanMermaidSource(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:mermaid)?\s*\r?\n?/i, "")
    .replace(/\r?\n?```\s*$/i, "")
    .trim();
}

export function MermaidDiagram({ chart, className = "" }: MermaidDiagramProps) {
  const reactId = useId();
  const safeIdBase = reactId.replace(/[^a-zA-Z0-9_-]/g, "");
  const renderCounterRef = useRef(0);

  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [showRaw, setShowRaw] = useState(false);

  const cleanedChart = cleanMermaidSource(chart);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      if (!cleanedChart) {
        setSvg("");
        setError(null);
        return;
      }

      try {
        ensureMermaidInitialized();
        renderCounterRef.current += 1;
        const renderId = `mermaid-${safeIdBase}-${renderCounterRef.current}`;

        const { svg: renderedSvg } = await mermaid.render(renderId, cleanedChart);
        if (!cancelled) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Gagal merender diagram Mermaid.";
          setError(message);
          setSvg("");
        }
      }
    }

    void renderDiagram();

    return () => {
      cancelled = true;
    };
  }, [cleanedChart, safeIdBase]);

  if (!cleanedChart) {
    return null;
  }

  if (error) {
    return (
      <div
        className={`rounded-xl border border-red-300 bg-red-50 p-4 text-xs text-red-900 ${className}`}
      >
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="font-semibold text-red-900">
              Kesalahan sintaks diagram Mermaid
            </p>
            <p className="break-words text-red-800">{error}</p>
            <button
              type="button"
              onClick={() => setShowRaw((prev) => !prev)}
              className="mt-1 inline-flex items-center gap-1 rounded border border-red-300 bg-white px-2.5 py-1 text-[11px] font-medium text-red-900 transition-colors hover:bg-red-100"
            >
              {showRaw ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
              <span>
                {showRaw ? "Sembunyikan sumber Mermaid" : "Lihat sumber Mermaid"}
              </span>
            </button>
          </div>
        </div>

        {showRaw && (
          <pre className="mt-3 overflow-x-auto rounded-lg border border-red-200 bg-white p-3 font-mono text-[11px] leading-relaxed text-slate-900">
            <code>{cleanedChart}</code>
          </pre>
        )}
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-4 ${className}`}
    >
      {svg ? (
        <div
          className="mermaid-svg-container flex max-w-full justify-center overflow-x-auto [&_svg]:h-auto [&_svg]:max-w-full"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="py-6 text-center text-xs text-slate-600">
          Merender diagram...
        </div>
      )}
    </div>
  );
}

export default MermaidDiagram;
