export type ToolSection =
  | "Directories"
  | "AI & Agents"
  | "Dev Tools"
  | "UI Previews"
  | "Custom";

export type BuiltinModuleId =
  | "headless-browsers"
  | "api-directory"
  | "learning-repo"
  | "local-llm"
  | "clawbot"
  | "git-mastery"
  | "ui-library"
  | "company-ai"
  | "streamfeed";

export interface ToolEntry {
  id: string;
  name: string;
  section: ToolSection;
  description: string;
  kind: "builtin" | "external";
  moduleId?: BuiltinModuleId;
  url?: string;
  runtime: string;
  pinned: boolean;
  createdAt: string;
}

export type HeadlessCategory =
  | "Browser Engines"
  | "Multi-Drivers"
  | "Chromium Drivers"
  | "PhantomJS & Lightweight Drivers"
  | "Scraping & Agentic Tools";

export interface HeadlessBrowserTool {
  id: string;
  name: string;
  category: HeadlessCategory;
  description: string;
  languages: string[];
  license: string;
  url: string;
}

export type ApiCategory =
  | "AI"
  | "Automation"
  | "Business"
  | "Ecommerce"
  | "Developer Tools"
  | "Social Media"
  | "Travel"
  | "Video"
  | "News"
  | "Real Estate"
  | "SEO"
  | "Jobs";

export type ApiAuthType = "API Key" | "OAuth2" | "None";

export interface ApiDirectoryEntry {
  id: string;
  name: string;
  category: ApiCategory;
  description: string;
  auth: ApiAuthType;
  https: boolean;
  tags: string[];
  url: string;
}

export interface BuildNote {
  id: string;
  project: string;
  summary: string;
  nextStep: string;
  createdAt: string;
}

export interface LocalModelSpec {
  id: string;
  name: string;
  fileSlug: string;
  paramsB: number;
  contextWindow: string;
  family: string;
  description: string;
}

export interface QuantizationLevel {
  id: "Q4_K_M" | "Q5_K_M" | "Q8_0" | "FP16";
  label: string;
  bitsPerWeight: number;
  qualityNote: string;
}

export type HardwareTarget = "apple-silicon" | "nvidia-gpu" | "cpu-only";

export interface LearningProject {
  id: string;
  category: "Databases" | "Shells" | "Games" | "Web Tools" | "AI & LLMs";
  title: string;
  language: string;
  summary: string;
  milestones: string[];
  checkCommand: string;
}

export interface GitWorkflowItem {
  id: string;
  group: "Safe Undo & Recovery" | "Worktrees & Parallel" | "Clean History" | "Regression & Config";
  title: string;
  summary: string;
  command: string;
  caution?: string;
}
