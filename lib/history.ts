import type { BlueprintDocument, BlueprintHistoryItem } from "@/lib/schemas";

export const HISTORY_STORAGE_KEY = "specforge_prd_history_v1";
const MAX_HISTORY_ITEMS = 20;

export function loadHistory(): BlueprintHistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BlueprintHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function persistHistory(items: BlueprintHistoryItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function upsertHistoryItem(
  items: BlueprintHistoryItem[],
  blueprint: BlueprintDocument,
  wizardData?: Record<string, unknown>,
  existingId?: string | null
): { items: BlueprintHistoryItem[]; id: string } {
  const now = new Date().toISOString();
  const id = existingId || `bp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const existing = items.find((item) => item.id === id);

  const entry: BlueprintHistoryItem = {
    id,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    blueprint,
    wizardData: wizardData ?? existing?.wizardData,
  };

  const remaining = items.filter((item) => item.id !== id);
  const next = [entry, ...remaining].slice(0, MAX_HISTORY_ITEMS);
  persistHistory(next);
  return { items: next, id };
}

export function duplicateHistoryEntry(
  items: BlueprintHistoryItem[],
  id: string
): BlueprintHistoryItem[] {
  const target = items.find((item) => item.id === id);
  if (!target) return items;

  const now = new Date().toISOString();
  const copyId = `bp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const copy: BlueprintHistoryItem = {
    ...target,
    id: copyId,
    createdAt: now,
    updatedAt: now,
    blueprint: {
      ...target.blueprint,
      title: `${target.blueprint.title} (Copy)`,
    },
  };

  const next = [copy, ...items].slice(0, MAX_HISTORY_ITEMS);
  persistHistory(next);
  return next;
}

export function deleteHistoryEntry(
  items: BlueprintHistoryItem[],
  id: string
): BlueprintHistoryItem[] {
  const next = items.filter((item) => item.id !== id);
  persistHistory(next);
  return next;
}
