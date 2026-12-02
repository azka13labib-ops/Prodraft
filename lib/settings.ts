export interface RouterSettings {
  baseURL: string;
  apiKey: string;
  modelFast: string;
  modelSmart: string;
  cachedModels: string[];
}

export const SETTINGS_STORAGE_KEY = "specforge_router_settings_v1";

export const DEFAULT_MODEL_FAST = "gemini-2.5-flash";
export const DEFAULT_MODEL_SMART = "claude-sonnet-4";

export const DEFAULT_ROUTER_SETTINGS: RouterSettings = {
  baseURL: "",
  apiKey: "",
  modelFast: DEFAULT_MODEL_FAST,
  modelSmart: DEFAULT_MODEL_SMART,
  cachedModels: [],
};

export function buildRouterHeaders(
  settings: RouterSettings,
  mode: "fast" | "smart"
): Record<string, string> {
  const headers: Record<string, string> = {};
  if (settings.baseURL.trim()) {
    headers["x-router-base-url"] = settings.baseURL.trim();
  }
  if (settings.apiKey.trim()) {
    headers["x-router-api-key"] = settings.apiKey.trim();
  }
  const selectedModel =
    mode === "fast" ? settings.modelFast.trim() : settings.modelSmart.trim();
  if (selectedModel) {
    headers["x-router-model"] = selectedModel;
  }
  return headers;
}
