import React from "react";
import type { BuilderType } from "@/lib/schemas";

export function MobileAppBlueprintGraphic() {
  return (
    <svg
      viewBox="0 0 160 120"
      className="h-24 w-auto object-contain transition-transform duration-300 ease-out group-hover:scale-105"
      role="img"
      aria-label="Ilustrasi Mobile App PRD"
    >
      <defs>
        <linearGradient id="sfAppBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="sfAppScreen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
      </defs>
      <g transform="rotate(-10 68 62)">
        <rect
          x="40"
          y="18"
          width="52"
          height="86"
          rx="10"
          fill="url(#sfAppBody)"
          stroke="#4f46e5"
          strokeWidth="1.5"
        />
        <rect
          x="44"
          y="24"
          width="44"
          height="72"
          rx="6"
          fill="url(#sfAppScreen)"
        />
        <rect
          x="58"
          y="27"
          width="16"
          height="3"
          rx="1.5"
          fill="#6366f1"
          opacity="0.8"
        />
        <rect
          x="49"
          y="36"
          width="34"
          height="14"
          rx="3"
          fill="#4f46e5"
          opacity="0.5"
          stroke="#818cf8"
          strokeWidth="0.8"
        />
        <rect
          x="49"
          y="54"
          width="16"
          height="16"
          rx="3"
          fill="#38bdf8"
          opacity="0.3"
          stroke="#38bdf8"
          strokeWidth="0.8"
        />
        <rect
          x="68"
          y="54"
          width="15"
          height="16"
          rx="3"
          fill="#6366f1"
          opacity="0.35"
          stroke="#818cf8"
          strokeWidth="0.8"
        />
        <rect
          x="49"
          y="74"
          width="34"
          height="6"
          rx="2"
          fill="#818cf8"
          opacity="0.55"
        />
        <rect
          x="49"
          y="83"
          width="24"
          height="5"
          rx="2"
          fill="#6366f1"
          opacity="0.4"
        />
      </g>
      <g transform="rotate(6 108 66)">
        <rect
          x="84"
          y="34"
          width="42"
          height="58"
          rx="6"
          fill="#0f172a"
          stroke="#6366f1"
          strokeWidth="1.2"
        />
        <line
          x1="90"
          y1="45"
          x2="118"
          y2="45"
          stroke="#818cf8"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="90"
          y1="53"
          x2="114"
          y2="53"
          stroke="#38bdf8"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1="90"
          y1="61"
          x2="120"
          y2="61"
          stroke="#6366f1"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <rect
          x="90"
          y="69"
          width="28"
          height="15"
          rx="3"
          fill="#312e81"
          stroke="#818cf8"
          strokeWidth="0.8"
        />
        <circle cx="97" cy="76" r="2.5" fill="#38bdf8" />
        <line
          x1="103"
          y1="76"
          x2="114"
          y2="76"
          stroke="#c7d2fe"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function MobileGameBlueprintGraphic() {
  return (
    <svg
      viewBox="0 0 160 120"
      className="h-24 w-auto object-contain transition-transform duration-300 ease-out group-hover:scale-105"
      role="img"
      aria-label="Ilustrasi Game GDD"
    >
      <rect
        x="66"
        y="18"
        width="60"
        height="44"
        rx="7"
        fill="#0f172a"
        stroke="#2563eb"
        strokeWidth="1.5"
      />
      <rect
        x="71"
        y="23"
        width="50"
        height="32"
        rx="4"
        fill="#1e3a8a"
        opacity="0.85"
      />
      <path
        d="M76 48 L88 36 L98 44 L108 32 L117 48 Z"
        fill="#3b82f6"
        opacity="0.6"
      />
      <circle cx="111" cy="30" r="3" fill="#60a5fa" />

      <g transform="translate(26, 44)">
        <path
          d="M16 14 C8 14 2 22 2 34 C2 44 8 50 16 48 C22 46 25 39 30 39 L52 39 C57 39 60 46 66 48 C74 50 80 44 80 34 C80 22 74 14 66 14 Z"
          fill="#0f172a"
          stroke="#2563eb"
          strokeWidth="1.6"
        />
        <rect x="17" y="23" width="5" height="15" rx="1.5" fill="#60a5fa" />
        <rect x="12" y="28" width="15" height="5" rx="1.5" fill="#60a5fa" />
        <circle cx="62" cy="25" r="3" fill="#60a5fa" />
        <circle cx="69" cy="31" r="3" fill="#3b82f6" />
        <circle cx="55" cy="31" r="3" fill="#93c5fd" />
        <circle cx="62" cy="37" r="3" fill="#3b82f6" />
        <rect
          x="35"
          y="25"
          width="12"
          height="4"
          rx="2"
          fill="#60a5fa"
          opacity="0.7"
        />
      </g>
      <rect
        x="92"
        y="70"
        width="38"
        height="24"
        rx="5"
        fill="#1e3a8a"
        stroke="#60a5fa"
        strokeWidth="1.2"
      />
      <circle cx="103" cy="82" r="5" fill="#3b82f6" />
      <line
        x1="112"
        y1="79"
        x2="124"
        y2="79"
        stroke="#bfdbfe"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="112"
        y1="85"
        x2="121"
        y2="85"
        stroke="#93c5fd"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WebsiteBlueprintGraphic() {
  return (
    <svg
      viewBox="0 0 160 120"
      className="h-24 w-auto object-contain transition-transform duration-300 ease-out group-hover:scale-105"
      role="img"
      aria-label="Ilustrasi Website PRD"
    >
      <g transform="rotate(-4 80 56)">
        <rect
          x="28"
          y="20"
          width="96"
          height="62"
          rx="8"
          fill="#0f172a"
          stroke="#7c3aed"
          strokeWidth="1.5"
        />
        <rect x="32" y="24" width="88" height="10" rx="4" fill="#2e1065" />
        <circle cx="38" cy="29" r="2" fill="#a78bfa" />
        <circle cx="44" cy="29" r="2" fill="#38bdf8" />
        <circle cx="50" cy="29" r="2" fill="#c4b5fd" />
        <rect
          x="34"
          y="38"
          width="52"
          height="22"
          rx="4"
          fill="#4c1d95"
          stroke="#a78bfa"
          strokeWidth="0.8"
        />
        <path
          d="M40 55 L50 45 L58 51 L68 42 L80 55 Z"
          fill="#a78bfa"
          opacity="0.7"
        />
        <rect
          x="90"
          y="38"
          width="28"
          height="10"
          rx="3"
          fill="#7c3aed"
          opacity="0.7"
        />
        <rect
          x="90"
          y="51"
          width="28"
          height="9"
          rx="3"
          fill="#8b5cf6"
          opacity="0.45"
        />
        <rect
          x="34"
          y="64"
          width="26"
          height="13"
          rx="3"
          fill="#1e293b"
          stroke="#8b5cf6"
          strokeWidth="0.7"
        />
        <rect
          x="64"
          y="64"
          width="26"
          height="13"
          rx="3"
          fill="#1e293b"
          stroke="#8b5cf6"
          strokeWidth="0.7"
        />
        <rect
          x="94"
          y="64"
          width="24"
          height="13"
          rx="3"
          fill="#1e293b"
          stroke="#8b5cf6"
          strokeWidth="0.7"
        />
      </g>
      <g transform="rotate(8 104 82)">
        <rect
          x="74"
          y="64"
          width="56"
          height="36"
          rx="6"
          fill="#2e1065"
          stroke="#c4b5fd"
          strokeWidth="1.3"
        />
        <line
          x1="82"
          y1="74"
          x2="112"
          y2="74"
          stroke="#ddd6fe"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="82"
          y1="81"
          x2="122"
          y2="81"
          stroke="#a78bfa"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <rect x="82" y="87" width="22" height="7" rx="3" fill="#7c3aed" />
      </g>
    </svg>
  );
}

export function WebAppBlueprintGraphic() {
  return (
    <svg
      viewBox="0 0 160 120"
      className="h-24 w-auto object-contain transition-transform duration-300 ease-out group-hover:scale-105"
      role="img"
      aria-label="Ilustrasi SaaS PRD"
    >
      <rect
        x="26"
        y="20"
        width="90"
        height="64"
        rx="8"
        fill="#0f172a"
        stroke="#0891b2"
        strokeWidth="1.5"
      />
      <rect x="30" y="24" width="18" height="56" rx="4" fill="#1e293b" />
      <rect x="34" y="30" width="10" height="4" rx="1.5" fill="#22d3ee" />
      <rect x="34" y="38" width="10" height="3" rx="1.5" fill="#64748b" />
      <rect x="34" y="45" width="10" height="3" rx="1.5" fill="#64748b" />
      <rect x="34" y="52" width="10" height="3" rx="1.5" fill="#64748b" />

      <rect
        x="52"
        y="26"
        width="28"
        height="22"
        rx="4"
        fill="#1e293b"
        stroke="#22d3ee"
        strokeWidth="0.8"
      />
      <circle
        cx="66"
        cy="37"
        r="6"
        fill="none"
        stroke="#22d3ee"
        strokeWidth="2.5"
        strokeDasharray="24 14"
      />
      <rect
        x="84"
        y="26"
        width="28"
        height="22"
        rx="4"
        fill="#1e293b"
        stroke="#6366f1"
        strokeWidth="0.8"
      />
      <rect x="89" y="39" width="4" height="6" rx="1" fill="#22d3ee" />
      <rect x="95" y="34" width="4" height="11" rx="1" fill="#818cf8" />
      <rect x="101" y="31" width="4" height="14" rx="1" fill="#22d3ee" />

      <rect
        x="52"
        y="52"
        width="60"
        height="26"
        rx="4"
        fill="#1e293b"
        stroke="#22d3ee"
        strokeWidth="0.8"
      />
      <rect x="58" y="64" width="6" height="10" rx="1.5" fill="#22d3ee" />
      <rect x="68" y="59" width="6" height="15" rx="1.5" fill="#6366f1" />
      <rect x="78" y="61" width="6" height="13" rx="1.5" fill="#22d3ee" />
      <rect x="88" y="56" width="6" height="18" rx="1.5" fill="#818cf8" />
      <rect x="98" y="62" width="6" height="12" rx="1.5" fill="#22d3ee" />

      <g transform="translate(94, 52)">
        <ellipse
          cx="22"
          cy="10"
          rx="18"
          ry="6"
          fill="#1e293b"
          stroke="#22d3ee"
          strokeWidth="1.4"
        />
        <path
          d="M4 10 L4 24 C4 27.5 12 30 22 30 C32 30 40 27.5 40 24 L40 10"
          fill="#0f172a"
          stroke="#22d3ee"
          strokeWidth="1.4"
        />
        <path
          d="M4 24 L4 38 C4 41.5 12 44 22 44 C32 44 40 41.5 40 38 L40 24"
          fill="#0f172a"
          stroke="#6366f1"
          strokeWidth="1.4"
        />
        <ellipse cx="22" cy="10" rx="18" ry="6" fill="#0891b2" opacity="0.5" />
      </g>
    </svg>
  );
}

export function BuilderBlueprintGraphic({ type }: { type: BuilderType }) {
  switch (type) {
    case "app_prd":
      return <MobileAppBlueprintGraphic />;
    case "game_gdd":
      return <MobileGameBlueprintGraphic />;
    case "web_prd":
      return <WebsiteBlueprintGraphic />;
    case "saas_prd":
      return <WebAppBlueprintGraphic />;
  }
}
