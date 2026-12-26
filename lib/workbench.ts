import type {
  ApiAuthType,
  ApiCategory,
  ApiDirectoryEntry,
  HardwareTarget,
  HeadlessBrowserTool,
  HeadlessCategory,
  ToolEntry,
  ToolSection,
} from "./types";

const VALID_SECTIONS: ToolSection[] = [
  "Directories",
  "AI & Agents",
  "Dev Tools",
  "UI Previews",
  "Custom",
];

export interface ToolFilterOptions {
  query?: string;
  section?: ToolSection | "All";
  pinnedOnly?: boolean;
}

export function filterTools(tools: ToolEntry[], opts: ToolFilterOptions): ToolEntry[] {
  const q = (opts.query || "").trim().toLowerCase();
  const section = opts.section || "All";

  return tools.filter((tool) => {
    if (opts.pinnedOnly && !tool.pinned) return false;
    if (section !== "All" && tool.section !== section) return false;
    if (!q) return true;
    return (
      tool.name.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.section.toLowerCase().includes(q) ||
      tool.runtime.toLowerCase().includes(q)
    );
  });
}

export interface NewToolInput {
  name: string;
  section: ToolSection;
  description: string;
  url: string;
  runtime?: string;
  pinned?: boolean;
}

export function validateNewTool(
  input: NewToolInput
): { ok: true; data: Omit<ToolEntry, "id" | "createdAt"> } | { ok: false; error: string } {
  const name = (input.name || "").trim();
  const description = (input.description || "").trim();
  const url = (input.url || "").trim();
  const runtime = (input.runtime || "Web App").trim();

  if (name.length < 2) {
    return { ok: false, error: "Tool name must be at least 2 characters." };
  }
  if (!VALID_SECTIONS.includes(input.section)) {
    return { ok: false, error: "Please choose a valid section." };
  }
  if (description.length < 6) {
    return { ok: false, error: "Please provide a short description (at least 6 characters)." };
  }
  if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(url)) {
    return { ok: false, error: "Please enter a valid http:// or https:// URL." };
  }

  return {
    ok: true,
    data: {
      name,
      section: input.section,
      description,
      kind: "external",
      url,
      runtime: runtime || "Web App",
      pinned: Boolean(input.pinned),
    },
  };
}

export interface HeadlessFilterOptions {
  query?: string;
  category?: HeadlessCategory | "All";
  language?: string;
}

export function filterHeadlessBrowsers(
  items: HeadlessBrowserTool[],
  opts: HeadlessFilterOptions
): HeadlessBrowserTool[] {
  const q = (opts.query || "").trim().toLowerCase();
  const category = opts.category || "All";
  const language = opts.language || "All";

  return items.filter((item) => {
    if (category !== "All" && item.category !== category) return false;
    if (language !== "All" && !item.languages.some((l) => l.toLowerCase() === language.toLowerCase())) {
      return false;
    }
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.license.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.languages.some((l) => l.toLowerCase().includes(q))
    );
  });
}

export interface ApiFilterOptions {
  query?: string;
  category?: ApiCategory | "All";
  auth?: ApiAuthType | "All";
}

export function filterPublicApis(
  items: ApiDirectoryEntry[],
  opts: ApiFilterOptions
): ApiDirectoryEntry[] {
  const q = (opts.query || "").trim().toLowerCase();
  const category = opts.category || "All";
  const auth = opts.auth || "All";

  return items.filter((item) => {
    if (category !== "All" && item.category !== category) return false;
    if (auth !== "All" && item.auth !== auth) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q))
    );
  });
}

export function estimateModelMemoryGb(
  paramsB: number,
  bitsPerWeight: number,
  contextK: number
): number {
  const weightsGb = (paramsB * 1e9 * (bitsPerWeight / 8)) / 1024 ** 3;
  const kvCacheGb = Math.max(0.25, (paramsB / 7) * (contextK / 8) * 0.65);
  const overheadGb = 0.6;
  return Math.round((weightsGb + kvCacheGb + overheadGb) * 10) / 10;
}

export function estimateTokensPerSec(
  paramsB: number,
  bitsPerWeight: number,
  hardware: HardwareTarget
): number {
  const baseBandwidthFactor =
    hardware === "nvidia-gpu" ? 420 : hardware === "apple-silicon" ? 210 : 38;
  const effectiveModelGb = Math.max(1.2, (paramsB * bitsPerWeight) / 8);
  const raw = baseBandwidthFactor / effectiveModelGb;
  return Math.max(3, Math.round(raw));
}

export interface CharTokenizerResult {
  vocab: string[];
  ids: number[];
}

export function tokenizeCharLevel(text: string): CharTokenizerResult {
  const chars = Array.from(text);
  const vocab = Array.from(new Set(chars)).sort();
  const indexByChar = new Map(vocab.map((ch, idx) => [ch, idx]));
  const ids = chars.map((ch) => indexByChar.get(ch) ?? 0);
  return { vocab, ids };
}

export function detokenizeCharLevel(ids: number[], vocab: string[]): string {
  return ids.map((id) => vocab[id] ?? "").join("");
}

export interface TokenCandidate {
  token: string;
  logit: number;
  probability: number;
}

export function computeNextTokenProbs(
  candidates: Array<{ token: string; logit: number }>,
  temperature: number,
  topK: number
): TokenCandidate[] {
  if (candidates.length === 0) return [];
  const safeTemp = Math.max(0.1, temperature);
  const safeTopK = Math.max(1, Math.min(candidates.length, Math.floor(topK)));

  const sorted = [...candidates].sort((a, b) => b.logit - a.logit).slice(0, safeTopK);
  const scaled = sorted.map((c) => c.logit / safeTemp);
  const maxScaled = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - maxScaled));
  const sumExp = exps.reduce((acc, v) => acc + v, 0) || 1;

  return sorted.map((c, idx) => ({
    token: c.token,
    logit: c.logit,
    probability: Math.round((exps[idx] / sumExp) * 1000) / 1000,
  }));
}
