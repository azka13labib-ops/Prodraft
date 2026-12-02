import type { BuilderType } from "@/lib/schemas";
import type { BuilderConfig } from "./types";
import { APP_BUILDER_CONFIG } from "./app";
import { GAME_BUILDER_CONFIG } from "./game";
import { WEBSITE_BUILDER_CONFIG } from "./website";
import { SAAS_BUILDER_CONFIG } from "./saas";

export const BUILDERS: Record<BuilderType, BuilderConfig> = {
  app_prd: APP_BUILDER_CONFIG,
  game_gdd: GAME_BUILDER_CONFIG,
  web_prd: WEBSITE_BUILDER_CONFIG,
  saas_prd: SAAS_BUILDER_CONFIG,
};

export const BUILDER_LIST: BuilderConfig[] = [
  APP_BUILDER_CONFIG,
  GAME_BUILDER_CONFIG,
  WEBSITE_BUILDER_CONFIG,
  SAAS_BUILDER_CONFIG,
];

export * from "./types";
