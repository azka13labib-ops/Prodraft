import type {
  AgentTaskSprint,
  BlueprintDocument,
  CoreFeature,
} from "@/lib/schemas";

export function stripMermaidFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:mermaid)?\s*\r?\n?/i, "")
    .replace(/\r?\n?```\s*$/i, "")
    .trim();
}

function formatFeatures(features: CoreFeature[]): string {
  if (!features.length) return "_No features defined._";
  return features
    .map((f) => {
      const criteria = f.acceptanceCriteria
        .map((c) => `  - ${c}`)
        .join("\n");
      return `### ${f.name} (${f.priority})\n\n**User Story:** ${f.userStory}\n\n**Acceptance Criteria:**\n${criteria || "  - _None_"}`;
    })
    .join("\n\n");
}

function formatSprints(sprints: AgentTaskSprint[]): string {
  if (!sprints.length) return "_No sprints defined._";
  return sprints
    .map((sprint) => {
      const tasks = sprint.tasks.map((t) => `- [ ] ${t}`).join("\n");
      return `### ${sprint.phase}\n\n**Goal:** ${sprint.goal}\n\n${tasks || "- [ ] _No tasks_"}`;
    })
    .join("\n\n");
}

export function compileBlueprintToMarkdown(doc: BlueprintDocument): string {
  const parts: string[] = [];

  parts.push(`# ${doc.title}`);
  parts.push(
    `> **Builder:** \`${doc.builderType}\` | **Language:** ${doc.language} | **Mode:** ${doc.agentMode}`
  );

  parts.push(`## Overview\n\n${doc.overview}`);

  const usersList =
    doc.targetUsers.length > 0
      ? doc.targetUsers.map((u) => `- ${u}`).join("\n")
      : "- _None specified_";
  parts.push(`## Target Users\n\n${usersList}`);

  // Domain-specific sections
  if (doc.builderType === "app_prd") {
    parts.push(
      `## Core Features\n\n${formatFeatures(doc.domainSections.coreFeatures)}`
    );
    parts.push(
      `## Mobile Architecture & Offline Strategy\n\n${doc.domainSections.mobileArchitectureAndOffline}`
    );
    parts.push(`## Data Model\n\n${doc.domainSections.dataModel}`);
    parts.push(
      `## Monetization & GDPR Compliance\n\n${doc.domainSections.monetizationAndCompliance}`
    );
  } else if (doc.builderType === "game_gdd") {
    parts.push(
      `## Core Gameplay Loop\n\n${doc.domainSections.coreGameplayLoop}`
    );
    parts.push(
      `## Mechanics & Controls\n\n${doc.domainSections.mechanicsAndControls}`
    );
    parts.push(`## Asset Catalog\n\n${doc.domainSections.assetCatalog}`);
    parts.push(`## Sound Design (SFX & BGM)\n\n${doc.domainSections.soundDesign}`);
    parts.push(
      `## Progression & Monetization\n\n${doc.domainSections.progressionAndMonetization}`
    );
  } else if (doc.builderType === "web_prd") {
    parts.push(
      `## Copywriting Wireframe\n\n${doc.domainSections.copywritingWireframe}`
    );
    parts.push(`## SEO Strategy & JSON-LD\n\n${doc.domainSections.seoStrategy}`);
    parts.push(
      `## Tailwind Component Architecture\n\n${doc.domainSections.tailwindComponentArchitecture}`
    );
    parts.push(
      `## Integrations & Conversion\n\n${doc.domainSections.integrationsAndConversion}`
    );
  } else if (doc.builderType === "saas_prd") {
    parts.push(
      `## Core Features\n\n${formatFeatures(doc.domainSections.coreFeatures)}`
    );
    parts.push(
      `## Multi-Tenant Database Schema\n\n${doc.domainSections.multiTenantDatabaseSchema}`
    );
    parts.push(`## RBAC Matrix\n\n${doc.domainSections.rbacMatrix}`);
    parts.push(
      `## Auth & Billing Specification\n\n${doc.domainSections.authAndBillingSpec}`
    );
    parts.push(
      `## API Endpoints & Analytics\n\n${doc.domainSections.apiEndpointsAndAnalytics}`
    );
  }

  // Architecture Mermaid
  const cleanMermaid = stripMermaidFences(doc.architectureMermaid);
  if (cleanMermaid) {
    parts.push(`## Architecture & Flow Diagram\n\n\`\`\`mermaid\n${cleanMermaid}\n\`\`\``);
  }

  // Edge Cases & Constraints
  const edgeCasesList =
    doc.edgeCasesAndConstraints.length > 0
      ? doc.edgeCasesAndConstraints.map((e) => `- ${e}`).join("\n")
      : "- _None specified_";
  parts.push(`## Edge Cases & Technical Constraints\n\n${edgeCasesList}`);

  // AI Agent Task Sprints
  parts.push(
    `## AI Agent Task Sprints\n\n${formatSprints(doc.agentTaskSprints)}`
  );

  return parts.join("\n\n");
}

export function compileBlueprintForAgent(doc: BlueprintDocument): string {
  const markdown = compileBlueprintToMarkdown(doc);
  return [
    `<!-- SPECFORGE_AGENT_PROMPT -->`,
    `You are acting as a Senior Full-Stack Engineer. Implement the following ${doc.builderType.toUpperCase()} blueprint step-by-step.`,
    `Follow the architecture, data models, edge cases, and execute the AI Agent Task Sprints in order, checking off each \`- [ ]\` item as you complete and verify it.`,
    `---`,
    markdown,
  ].join("\n\n");
}

export function compileTasksMarkdown(doc: BlueprintDocument): string {
  return [
    `# ${doc.title} — Implementation Tasks`,
    `> Builder: \`${doc.builderType}\` | Mode: ${doc.agentMode} | Language: ${doc.language}`,
    "",
    formatSprints(doc.agentTaskSprints),
  ].join("\n\n");
}

export function compileAgentsMd(doc: BlueprintDocument): string {
  const mainDocName = doc.builderType === "game_gdd" ? "GDD.md" : "PRD.md";
  const constraints =
    doc.edgeCasesAndConstraints.length > 0
      ? doc.edgeCasesAndConstraints.map((c) => `- ${c}`).join("\n")
      : "- Follow standard production error handling and input validation.";

  return `# AGENTS.md — ${doc.title}

## Project Overview
${doc.overview}

## Source Documents
- Read \`${mainDocName}\` for full product & architecture specifications.
- Follow \`TASKS.md\` phase-by-phase and check off each \`- [ ]\` item as you complete and verify it.
- Refer to \`architecture.mmd\` for the system/user flow diagram.

## Engineering Rules & Constraints
${constraints}

## Execution Workflow
1. Complete each sprint phase in \`TASKS.md\` in order.
2. Verify TypeScript types, build, and edge cases after each phase.
3. Keep changes clean, modular, and aligned with \`${mainDocName}\`.
`;
}
