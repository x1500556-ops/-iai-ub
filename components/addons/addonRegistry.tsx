import React from "react";
import { ApiDirectoryTool } from "../workbench/ApiDirectoryTool";
import {
  CompanyAiPreview,
  StreamFeedPreview,
} from "../workbench/DesignPreviewsGroup";
import {
  ClawBotTool,
  GitMasteryTool,
  LocalLlmTool,
  UiLibraryTool,
} from "../workbench/DeveloperToolsGroup";
import { HeadlessBrowsersTool } from "../workbench/HeadlessBrowsersTool";
import { LearningRepoTool } from "../workbench/LearningRepoTool";
import type { BuiltinModuleId } from "../../lib/types";

/**
 * Modular tool component registry.
 * Add new built-in interactive modules here by ID without modifying App.tsx routing.
 */
export const TOOL_MODULE_REGISTRY: Record<BuiltinModuleId, () => React.ReactNode> = {
  "headless-browsers": () => <HeadlessBrowsersTool />,
  "api-directory": () => <ApiDirectoryTool />,
  "learning-repo": () => <LearningRepoTool />,
  "local-llm": () => <LocalLlmTool />,
  clawbot: () => <ClawBotTool />,
  "git-mastery": () => <GitMasteryTool />,
  "ui-library": () => <UiLibraryTool />,
  "company-ai": () => <CompanyAiPreview />,
  streamfeed: () => <StreamFeedPreview />,
};

export function renderRegisteredToolModule(moduleId: BuiltinModuleId): React.ReactNode {
  const renderer = TOOL_MODULE_REGISTRY[moduleId];
  return renderer ? renderer() : null;
}
