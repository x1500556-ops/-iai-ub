export type ModuleSpoke =
  | "Build"
  | "Intelligence"
  | "Business"
  | "Creative"
  | "Cost & Commerce"
  | "Automation"
  | "Verification";

export type RiskLevel = "read" | "write" | "external" | "financial";

export type ModuleStatus = "working" | "connected" | "planned" | "unknown";

export interface PluginModuleManifest {
  id: string;
  spoke: ModuleSpoke;
  identity: {
    name: string;
    version: string;
    owner: string;
  };
  capability: string;
  interface: {
    mcpTool: string;
    inputSchema: string;
    outputSchema: string;
  };
  access: {
    credentials: string;
    permissions: string[];
  };
  risk: RiskLevel;
  status: ModuleStatus;
  verification: {
    tests: string[];
    lastReceiptId: string | null;
    lastCheckedAt: string | null;
    evidenceNote: string;
  };
  lifecycle: {
    enabled: boolean;
    replaceable: boolean;
    sourceRef: string;
  };
}

export interface RsisProposal {
  id: string;
  idempotencyKey: string;
  taskInput: string;
  outcomeSummary: string;
  matchedModuleId: string;
  matchedModuleName: string;
  matchedSpoke: ModuleSpoke;
  amandaRoute: string;
  risk: RiskLevel;
  requiresApproval: boolean;
  blockedReason: string | null;
  decision: "PENDING" | "YES" | "NO" | "LATER";
  createdAt: string;
  decidedAt: string | null;
}

export interface ElephantReceipt {
  id: string;
  proposalId: string;
  moduleId: string;
  moduleName: string;
  verdict: "APPROVED_EXECUTED" | "DENIED" | "DEFERRED" | "BLOCKED" | "REDTEAM_AUDIT";
  goldfishCheck: string;
  boomerangAudit: string;
  summary: string;
  createdAt: string;
}

export interface RedTeamResult {
  id: string;
  name: string;
  ruleChecked: string;
  passed: boolean;
  detail: string;
}

function mod(
  id: string,
  spoke: ModuleSpoke,
  name: string,
  capability: string,
  opts: {
    owner?: string;
    mcpTool: string;
    inputSchema?: string;
    outputSchema?: string;
    credentials?: string;
    permissions?: string[];
    risk: RiskLevel;
    status: ModuleStatus;
    evidenceNote: string;
    lastReceiptId?: string | null;
    sourceRef?: string;
  }
): PluginModuleManifest {
  return {
    id,
    spoke,
    identity: {
      name,
      version: "1.0.0",
      owner: opts.owner || "XKSH808",
    },
    capability,
    interface: {
      mcpTool: opts.mcpTool,
      inputSchema: opts.inputSchema || "{ task: string, dryRun?: boolean }",
      outputSchema: opts.outputSchema || "{ ok: boolean, summary: string, receiptId: string }",
    },
    access: {
      credentials: opts.credentials || "None (local read-only)",
      permissions: opts.permissions || ["read:local"],
    },
    risk: opts.risk,
    status: opts.status,
    verification: {
      tests: ["manifest-schema-check", "rsis808-gate-contract"],
      lastReceiptId: opts.lastReceiptId ?? null,
      lastCheckedAt: opts.lastReceiptId ? "2026-12-26T03:00:00.000Z" : null,
      evidenceNote: opts.evidenceNote,
    },
    lifecycle: {
      enabled: true,
      replaceable: true,
      sourceRef: opts.sourceRef || "wheel-registry",
    },
  };
}

export const INITIAL_WHEEL_MODULES: PluginModuleManifest[] = [
  // BUILD MODULE
  mod("mod-github", "Build", "GitHub", "Read repositories, branches, issues, and prepare pull request drafts.", {
    mcpTool: "github.repo_inspect",
    credentials: "GitHub OAuth / PAT",
    permissions: ["repo:read", "pr:draft"],
    risk: "write",
    status: "connected",
    evidenceNote: "API catalog entry verified; write actions gated by RSIS808.",
    sourceRef: "workbench:api-directory",
  }),
  mod("mod-appdeploy", "Build", "AppDeploy", "Package and stage build artifacts for deployment approval.", {
    mcpTool: "appdeploy.stage_release",
    credentials: "Deploy token",
    permissions: ["deploy:stage"],
    risk: "external",
    status: "planned",
    evidenceNote: "Manifest registered; remote deploy target not yet tested.",
  }),
  mod("mod-apper", "Build", "Apper", "Generate mobile app screen blueprints and component trees.", {
    mcpTool: "apper.blueprint",
    risk: "read",
    status: "planned",
    evidenceNote: "Catalog placeholder awaiting integration check.",
  }),
  mod("mod-make-app", "Build", "Make App", "Scaffold declarative UI layouts and state flows.", {
    mcpTool: "makeapp.scaffold",
    risk: "write",
    status: "working",
    lastReceiptId: "rcpt-seed-ui",
    evidenceNote: "Verified against Declarative JSX UI Engine in Workbench.",
    sourceRef: "workbench:ui-library",
  }),
  mod("mod-plugin-creator", "Build", "Plugin Creator", "Validate and register new replaceable wheel module manifests.", {
    mcpTool: "plugin.create_manifest",
    risk: "write",
    status: "working",
    lastReceiptId: "rcpt-seed-plugin",
    evidenceNote: "Manifest validator verified by unit tests.",
    sourceRef: "wheel:registry",
  }),
  mod("mod-huggingface", "Build", "Hugging Face", "Inspect open-weight GGUF models and inference endpoints.", {
    mcpTool: "hf.model_lookup",
    credentials: "HF API Token (optional)",
    permissions: ["models:read"],
    risk: "read",
    status: "connected",
    evidenceNote: "GGUF sizer and API reference verified locally.",
    sourceRef: "workbench:local-llm",
  }),
  mod("mod-git-mastery", "Build", "Git Mastery", "Enforce safe Git recovery, worktrees, autosquash, and --force-with-lease rules.", {
    mcpTool: "git.safe_workflow",
    risk: "read",
    status: "working",
    lastReceiptId: "rcpt-seed-git",
    evidenceNote: "Frozen baseline workflow catalog verified in Workbench.",
    sourceRef: "workbench:git-mastery",
  }),

  // INTELLIGENCE MODULE
  mod("mod-exa", "Intelligence", "Exa", "Neural web search for technical docs and research links.", {
    mcpTool: "exa.search",
    credentials: "Exa API Key",
    permissions: ["web:search"],
    risk: "read",
    status: "planned",
    evidenceNote: "API key not connected in current workspace.",
  }),
  mod("mod-firecrawl", "Intelligence", "Firecrawl", "Extract clean markdown from approved web URLs.", {
    mcpTool: "firecrawl.scrape",
    credentials: "Firecrawl API Key",
    permissions: ["web:read"],
    risk: "read",
    status: "planned",
    evidenceNote: "Pending API key and test receipt.",
  }),
  mod("mod-tinyfish", "Intelligence", "TinyFish", "Lightweight web extraction task runner.", {
    mcpTool: "tinyfish.extract",
    credentials: "TinyFish Key",
    permissions: ["web:read"],
    risk: "read",
    status: "unknown",
    evidenceNote: "UNKNOWN: No local repo or verified endpoint detected during audit.",
  }),
  mod("mod-browser", "Intelligence", "Browser", "Headless browser reference & Playwright runtime catalog.", {
    mcpTool: "browser.catalog_lookup",
    risk: "read",
    status: "working",
    lastReceiptId: "rcpt-seed-browser",
    evidenceNote: "Headless Browsers catalog & Playwright CLI verified locally.",
    sourceRef: "workbench:headless-browsers",
  }),
  mod("mod-browser-use", "Intelligence", "Browser Use", "Agentic multi-step browser automation blueprint (Python + Playwright).", {
    mcpTool: "browseruse.plan_task",
    permissions: ["browser:navigate"],
    risk: "external",
    status: "connected",
    evidenceNote: "Listed in Headless Browsers catalog; live browser execution gated.",
    sourceRef: "workbench:headless-browsers",
  }),
  mod("mod-osint", "Intelligence", "OSINT Toolkit & Guard", "Authorised OSINT Agent Guard and OSINT Toolkit reconnaissance checks.", {
    mcpTool: "osint.guard_check",
    credentials: "Authorised scope token",
    permissions: ["osint:read_public"],
    risk: "external",
    status: "unknown",
    evidenceNote: "UNKNOWN: Integration status of Authorised OSINT Agent Guard and OSINT Toolkit unverified.",
  }),
  mod("mod-openseo", "Intelligence", "OpenSEO", "Inspect Core Web Vitals, indexing status, and SEO audit checklists.", {
    mcpTool: "openseo.audit",
    credentials: "Google Search Console / PSI Key",
    permissions: ["seo:read"],
    risk: "connected" === "connected" ? "read" : "read",
    status: "connected",
    evidenceNote: "Search Console & PageSpeed API references verified in catalog.",
    sourceRef: "workbench:api-directory",
  }),

  // BUSINESS MODULE
  mod("mod-gmail", "Business", "Gmail", "Draft client replies and daily digests for explicit Founder approval.", {
    mcpTool: "gmail.draft_message",
    credentials: "Google Workspace OAuth",
    permissions: ["gmail:draft"],
    risk: "external",
    status: "planned",
    evidenceNote: "OAuth not connected; sending strictly blocked without RSIS808 YES.",
  }),
  mod("mod-calendar", "Business", "Calendar", "Prepare schedule blocks and reminder drafts.", {
    mcpTool: "calendar.propose_event",
    credentials: "Google Calendar OAuth",
    permissions: ["calendar:write"],
    risk: "write",
    status: "planned",
    evidenceNote: "Awaiting OAuth connection and verification test.",
  }),
  mod("mod-notion", "Business", "Notion", "Sync structured project notes and SOPs.", {
    mcpTool: "notion.append_page",
    credentials: "Notion Integration Token",
    permissions: ["notion:write"],
    risk: "write",
    status: "unknown",
    evidenceNote: "UNKNOWN: No Notion workspace token or test receipt found.",
  }),
  mod("mod-slack", "Business", "Slack", "Socket-mode message bridge via local ClawBot channel.", {
    mcpTool: "slack.post_draft",
    credentials: "Slack Socket Token",
    permissions: ["chat:write"],
    risk: "external",
    status: "connected",
    evidenceNote: "Channel setup guide verified in ClawBot Assistant; outbound requires YES.",
    sourceRef: "workbench:clawbot",
  }),
  mod("mod-metricool", "Business", "Metricool", "Schedule social analytics and post drafts.", {
    mcpTool: "metricool.queue_post",
    credentials: "Metricool API Key",
    permissions: ["social:publish"],
    risk: "external",
    status: "unknown",
    evidenceNote: "UNKNOWN: Integration not present in existing codebase.",
  }),
  mod("mod-gumroad", "Business", "Gumroad", "Check digital product listings and sales summaries.", {
    mcpTool: "gumroad.list_products",
    credentials: "Gumroad Access Token",
    permissions: ["sales:read"],
    risk: "financial",
    status: "planned",
    evidenceNote: "Financial/commerce scope; read-only check awaits API token.",
  }),
  mod("mod-zillow", "Business", "Zillow", "Look up property comps and housing market listings.", {
    mcpTool: "zillow.market_lookup",
    credentials: "Real Estate API Key",
    permissions: ["market:read"],
    risk: "read",
    status: "connected",
    evidenceNote: "Real estate API endpoints cataloged (RentCast / Census).",
    sourceRef: "workbench:api-directory",
  }),

  // CREATIVE MODULE
  mod("mod-runway", "Creative", "Runway", "Draft video generation job specs.", {
    mcpTool: "runway.compose_job",
    credentials: "Runway API Key",
    permissions: ["media:generate"],
    risk: "financial",
    status: "unknown",
    evidenceNote: "UNKNOWN: Paid media generation API not connected.",
  }),
  mod("mod-fal", "Creative", "fal", "Prepare fast image/video inference payloads.", {
    mcpTool: "fal.run_workflow",
    credentials: "fal Key",
    permissions: ["media:generate"],
    risk: "financial",
    status: "unknown",
    evidenceNote: "UNKNOWN: No fal credentials or test receipts.",
  }),
  mod("mod-vidiq", "Creative", "vidIQ", "Analyze video title hooks and topic demand.", {
    mcpTool: "vidiq.topic_score",
    risk: "read",
    status: "planned",
    evidenceNote: "Mapped alongside StreamFeed UI preview.",
    sourceRef: "workbench:streamfeed",
  }),
  mod("mod-content-studio", "Creative", "Content Studio", "Assemble copy drafts and editorial previews.", {
    mcpTool: "studio.draft_copy",
    risk: "write",
    status: "working",
    lastReceiptId: "rcpt-seed-studio",
    evidenceNote: "CompanyAI & StreamFeed editorial previews verified.",
    sourceRef: "workbench:company-ai",
  }),

  // COST & COMMERCE
  mod("mod-finances", "Cost & Commerce", "Finances", "Track API costs, local vs cloud savings, and spend limits.", {
    mcpTool: "finances.cost_estimate",
    risk: "financial",
    status: "planned",
    evidenceNote: "Financial approval rules enforced by RSIS808; ledger not linked.",
  }),
  mod("mod-etsy", "Cost & Commerce", "Etsy", "Draft shop listings and pricing checks.", {
    mcpTool: "etsy.draft_listing",
    credentials: "Etsy OAuth",
    permissions: ["shop:write"],
    risk: "financial",
    status: "unknown",
    evidenceNote: "UNKNOWN: No Etsy OAuth client configured.",
  }),
  mod("mod-freebieagent", "Cost & Commerce", "FreebieAgent", "Discover zero-cost / free-tier developer and SaaS offers.", {
    mcpTool: "freebie.find_free_tiers",
    risk: "read",
    status: "connected",
    evidenceNote: "Free no-auth APIs indexed in Public APIs Directory.",
    sourceRef: "workbench:api-directory",
  }),
  mod("mod-promocodes", "Cost & Commerce", "Promocodes", "Verify promotional discount rules before checkout.", {
    mcpTool: "promo.validate_code",
    risk: "financial",
    status: "unknown",
    evidenceNote: "UNKNOWN: No promo provider connected.",
  }),
  mod("mod-moneydeals", "Cost & Commerce", "MoneyDeals", "Compare recurring tool costs and local alternatives.", {
    mcpTool: "deals.compare_cost",
    risk: "read",
    status: "planned",
    evidenceNote: "Planned cost comparison module.",
  }),
  mod("mod-techsource", "Cost & Commerce", "TechSource", "Hardware and local LLM compute sizing recommendations.", {
    mcpTool: "techsource.hardware_size",
    risk: "read",
    status: "working",
    lastReceiptId: "rcpt-seed-llm",
    evidenceNote: "Hardware VRAM and tok/s estimator verified by unit tests.",
    sourceRef: "workbench:local-llm",
  }),

  // AUTOMATION MODULE
  mod("mod-automations", "Automation", "Automations", "Webhook and n8n/Temporal workflow orchestration blueprints.", {
    mcpTool: "automations.trigger_draft",
    credentials: "n8n API Key",
    permissions: ["workflow:trigger"],
    risk: "external",
    status: "connected",
    evidenceNote: "n8n & Temporal REST specs indexed in Public APIs Directory.",
    sourceRef: "workbench:api-directory",
  }),
  mod("mod-onestop", "Automation", "One-Stop Studio", "Unified Workbench launcher organizing custom and built-in tools.", {
    mcpTool: "studio.list_tools",
    risk: "write",
    status: "working",
    lastReceiptId: "rcpt-seed-hub",
    evidenceNote: "Workbench Hub CRUD & JSON persistence verified.",
    sourceRef: "workbench:hub",
  }),
  mod("mod-automation808", "Automation", "Automation808", "Scheduled sweep drafts routed to Founder approval.", {
    mcpTool: "automation808.sweep_drafts",
    risk: "write",
    status: "planned",
    evidenceNote: "Awaiting live sweep cron integration.",
  }),
  mod("mod-tide-times", "Automation", "Tide Times", "Open-Meteo marine and Hawaii tide schedule lookup.", {
    mcpTool: "tides.hawaii_forecast",
    risk: "read",
    status: "connected",
    evidenceNote: "Open-Meteo zero-auth endpoint cataloged.",
    sourceRef: "workbench:api-directory",
  }),

  // THE VERIFICATION RING
  mod("mod-goldfish", "Verification", "Goldfish", "Verify module outputs, test assertions, and factual status claims.", {
    owner: "Verification Ring",
    mcpTool: "goldfish.verify_output",
    risk: "read",
    status: "working",
    lastReceiptId: "rcpt-seed-goldfish",
    evidenceNote: "Active verifier enforcing UNKNOWN stays UNKNOWN without receipts.",
    sourceRef: "spine:goldfish",
  }),
  mod("mod-boomerang", "Verification", "Boomerang", "Audit end-to-end Pinchy routing, idempotency, and red-team safety.", {
    owner: "Verification Ring",
    mcpTool: "boomerang.audit_workflow",
    risk: "read",
    status: "working",
    lastReceiptId: "rcpt-seed-boomerang",
    evidenceNote: "Active workflow auditor and red-team suite runner.",
    sourceRef: "spine:boomerang",
  }),
  mod("mod-ai-psychiatry", "Verification", "AI Psychiatry", "Detect overconfidence, hallucinated success claims, and drift.", {
    owner: "Verification Ring",
    mcpTool: "psychiatry.check_hallucination",
    risk: "read",
    status: "working",
    lastReceiptId: "rcpt-seed-psych",
    evidenceNote: "Guards against claiming untested modules work.",
    sourceRef: "spine:verification",
  }),
  mod("mod-files", "Verification", "Files & Evidence", "Immutable Elephant SSOT receipts and read-only audit snapshots.", {
    owner: "Elephant SSOT",
    mcpTool: "elephant.store_receipt",
    risk: "write",
    status: "working",
    lastReceiptId: "rcpt-seed-elephant",
    evidenceNote: "Backed by persistent JSON SSOT store.",
    sourceRef: "spine:elephant",
  }),
];
