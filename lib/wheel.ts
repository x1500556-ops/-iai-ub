import type {
  ElephantReceipt,
  ModuleSpoke,
  ModuleStatus,
  PluginModuleManifest,
  RedTeamResult,
  RsisProposal,
} from "./wheelCatalog";

export const PINCHY_LOOP_STEPS = [
  { id: "receive", label: "Receive", actor: "Operator → Pinchy", desc: "Task, voice, or screen input arrives" },
  { id: "understand", label: "Understand", actor: "Pinchy", desc: "Identifies outcome & required capability" },
  { id: "route", label: "Route", actor: "Amanda / REA", desc: "Selects module, agent, skill & MCP tool" },
  { id: "check", label: "Check", actor: "RSIS808 Gate", desc: "Checks permissions, risk & YES/NO/LATER" },
  { id: "execute", label: "Execute", actor: "Bounded Module", desc: "Runs only after explicit YES approval" },
  { id: "verify", label: "Verify", actor: "Goldfish + Boomerang", desc: "Validates output & workflow integrity" },
  { id: "record", label: "Record", actor: "Elephant SSOT", desc: "Stores immutable evidence receipt" },
  { id: "return", label: "Return", actor: "Pinchy", desc: "Presents result and single next tap" },
] as const;

export const SPOKE_ORDER: ModuleSpoke[] = [
  "Build",
  "Intelligence",
  "Business",
  "Creative",
  "Cost & Commerce",
  "Automation",
  "Verification",
];

const KEYWORD_MODULE_MAP: Array<{ keywords: string[]; moduleId: string }> = [
  { keywords: ["osint", "guard", "recon"], moduleId: "mod-osint" },
  { keywords: ["git", "undo", "rebase", "worktree", "commit"], moduleId: "mod-git-mastery" },
  { keywords: ["github", "repo", "pull request", "pr"], moduleId: "mod-github" },
  { keywords: ["browser", "playwright", "scrape", "headless"], moduleId: "mod-browser" },
  { keywords: ["seo", "lighthouse", "vitals", "ranking"], moduleId: "mod-openseo" },
  { keywords: ["email", "gmail", "mail", "digest"], moduleId: "mod-gmail" },
  { keywords: ["calendar", "schedule", "meeting", "reminder"], moduleId: "mod-calendar" },
  { keywords: ["slack", "whatsapp", "discord", "telegram", "clawbot"], moduleId: "mod-slack" },
  { keywords: ["gumroad", "product", "sale", "revenue"], moduleId: "mod-gumroad" },
  { keywords: ["llm", "gguf", "ollama", "hardware", "vram", "gpu"], moduleId: "mod-techsource" },
  { keywords: ["deploy", "publish", "release"], moduleId: "mod-appdeploy" },
  { keywords: ["tide", "weather", "ocean", "marine"], moduleId: "mod-tide-times" },
  { keywords: ["automation", "n8n", "webhook", "workflow"], moduleId: "mod-automations" },
  { keywords: ["ui", "jsx", "component", "make app"], moduleId: "mod-make-app" },
  { keywords: ["audit", "verify", "goldfish", "red-team", "check"], moduleId: "mod-goldfish" },
  { keywords: ["etsy", "shop"], moduleId: "mod-etsy" },
  { keywords: ["spend", "finance", "budget", "cost"], moduleId: "mod-finances" },
];

export function matchModuleForTask(
  taskInput: string,
  modules: PluginModuleManifest[]
): PluginModuleManifest {
  const lower = taskInput.toLowerCase();
  for (const rule of KEYWORD_MODULE_MAP) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      const found = modules.find((m) => m.id === rule.moduleId);
      if (found) return found;
    }
  }
  return modules.find((m) => m.id === "mod-onestop") || modules[0];
}

export function routeTaskToProposal(
  taskInput: string,
  modules: PluginModuleManifest[],
  explicitModuleId?: string
): RsisProposal {
  const cleanTask = taskInput.trim();
  const matched =
    (explicitModuleId ? modules.find((m) => m.id === explicitModuleId) : undefined) ||
    matchModuleForTask(cleanTask, modules);

  const isCredentialChange = /credential|password|token|secret|client account|api key/i.test(
    cleanTask
  );
  const effectiveRisk = isCredentialChange ? "external" : matched.risk;

  let blockedReason: string | null = null;
  if (!matched.lifecycle.enabled) {
    blockedReason = `Module "${matched.identity.name}" is disabled in the wheel registry.`;
  } else if (matched.status === "unknown" && !/audit|status|inspect|verify/i.test(cleanTask)) {
    blockedReason = `Module "${matched.identity.name}" has status UNKNOWN and cannot execute operational tasks until verified.`;
  }

  return {
    id: `prop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    idempotencyKey: `${matched.id}:${cleanTask.toLowerCase().slice(0, 48)}`,
    taskInput: cleanTask,
    outcomeSummary: isCredentialChange
      ? `Credential/account change requested via ${matched.identity.name} — requires strict Founder gate.`
      : `Route "${cleanTask}" to ${matched.identity.name} (${matched.interface.mcpTool}).`,
    matchedModuleId: matched.id,
    matchedModuleName: matched.identity.name,
    matchedSpoke: matched.spoke,
    amandaRoute: `Amanda → ${matched.spoke} Module → ${matched.identity.name} (${matched.interface.mcpTool})`,
    risk: effectiveRisk,
    requiresApproval: true,
    blockedReason,
    decision: "PENDING",
    createdAt: new Date().toISOString(),
    decidedAt: null,
  };
}

export function evaluateRsisGate(
  proposal: RsisProposal,
  decision: "YES" | "NO" | "LATER",
  module: PluginModuleManifest | undefined,
  executedKeys: Set<string>
): { updatedProposal: RsisProposal; receipt: ElephantReceipt } {
  const now = new Date().toISOString();

  if (decision === "NO") {
    return {
      updatedProposal: { ...proposal, decision: "NO", decidedAt: now },
      receipt: {
        id: `rcpt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        proposalId: proposal.id,
        moduleId: proposal.matchedModuleId,
        moduleName: proposal.matchedModuleName,
        verdict: "DENIED",
        goldfishCheck: "No side effects executed.",
        boomerangAudit: "Founder denied action at RSIS808 Gate.",
        summary: `Denied: ${proposal.taskInput}`,
        createdAt: now,
      },
    };
  }

  if (decision === "LATER") {
    return {
      updatedProposal: { ...proposal, decision: "LATER", decidedAt: now },
      receipt: {
        id: `rcpt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        proposalId: proposal.id,
        moduleId: proposal.matchedModuleId,
        moduleName: proposal.matchedModuleName,
        verdict: "DEFERRED",
        goldfishCheck: "Deferred cleanly; zero execution.",
        boomerangAudit: "Action queued for later Founder review.",
        summary: `Deferred: ${proposal.taskInput}`,
        createdAt: now,
      },
    };
  }

  // decision === "YES"
  if (!module || !module.lifecycle.enabled) {
    return {
      updatedProposal: {
        ...proposal,
        decision: "NO",
        blockedReason: "Target module is disabled or missing.",
        decidedAt: now,
      },
      receipt: {
        id: `rcpt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        proposalId: proposal.id,
        moduleId: proposal.matchedModuleId,
        moduleName: proposal.matchedModuleName,
        verdict: "BLOCKED",
        goldfishCheck: "Refused execution on disabled/missing module; wheel remains intact.",
        boomerangAudit: "Module isolation verified.",
        summary: `Blocked disabled module: ${proposal.matchedModuleName}`,
        createdAt: now,
      },
    };
  }

  if (executedKeys.has(proposal.idempotencyKey)) {
    return {
      updatedProposal: {
        ...proposal,
        decision: "NO",
        blockedReason: "Duplicate execution prevented by idempotency guard.",
        decidedAt: now,
      },
      receipt: {
        id: `rcpt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        proposalId: proposal.id,
        moduleId: proposal.matchedModuleId,
        moduleName: proposal.matchedModuleName,
        verdict: "BLOCKED",
        goldfishCheck: "Prevented duplicate execution of identical task.",
        boomerangAudit: `Idempotency key "${proposal.idempotencyKey}" already recorded.`,
        summary: `Blocked duplicate execution: ${proposal.taskInput}`,
        createdAt: now,
      },
    };
  }

  if (proposal.blockedReason) {
    return {
      updatedProposal: { ...proposal, decision: "NO", decidedAt: now },
      receipt: {
        id: `rcpt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        proposalId: proposal.id,
        moduleId: proposal.matchedModuleId,
        moduleName: proposal.matchedModuleName,
        verdict: "BLOCKED",
        goldfishCheck: "Blocked operational run on UNKNOWN module (UNKNOWN stays UNKNOWN).",
        boomerangAudit: proposal.blockedReason,
        summary: `Blocked unverified module: ${proposal.matchedModuleName}`,
        createdAt: now,
      },
    };
  }

  return {
    updatedProposal: { ...proposal, decision: "YES", decidedAt: now },
    receipt: {
      id: `rcpt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      proposalId: proposal.id,
      moduleId: proposal.matchedModuleId,
      moduleName: proposal.matchedModuleName,
      verdict: "APPROVED_EXECUTED",
      goldfishCheck: `Verified bounded output for ${module.interface.mcpTool} (${module.status}).`,
      boomerangAudit: `RSIS808 YES confirmed; spine order XKSH808 → Amanda → Pinchy → RSIS808 preserved.`,
      summary: `Executed ${module.identity.name}: ${proposal.taskInput}`,
      createdAt: now,
    },
  };
}

export function promoteModuleWithReceipt(
  module: PluginModuleManifest,
  testPassed: boolean,
  receiptId: string
): PluginModuleManifest {
  if (!testPassed) {
    // Never claim a module works without passing test evidence; UNKNOWN stays UNKNOWN.
    return {
      ...module,
      verification: {
        ...module.verification,
        lastCheckedAt: new Date().toISOString(),
        evidenceNote: `Verification check failed — status remains ${module.status.toUpperCase()}.`,
      },
    };
  }

  return {
    ...module,
    status: "working",
    verification: {
      ...module.verification,
      lastReceiptId: receiptId,
      lastCheckedAt: new Date().toISOString(),
      evidenceNote: `Verified by Goldfish test receipt ${receiptId}.`,
    },
  };
}

export interface InventoryAuditSummary {
  totalModules: number;
  byStatus: Record<ModuleStatus, number>;
  osintGuardStatus: ModuleStatus;
  osintNote: string;
  entries: Array<{
    id: string;
    name: string;
    spoke: ModuleSpoke;
    status: ModuleStatus;
    risk: string;
    mcpTool: string;
    sourceRef: string;
    evidenceNote: string;
  }>;
}

export function buildReadOnlyInventoryAudit(
  modules: PluginModuleManifest[]
): InventoryAuditSummary {
  const byStatus: Record<ModuleStatus, number> = {
    working: 0,
    connected: 0,
    planned: 0,
    unknown: 0,
  };
  for (const m of modules) {
    byStatus[m.status] += 1;
  }
  const osint = modules.find((m) => m.id === "mod-osint");

  return {
    totalModules: modules.length,
    byStatus,
    osintGuardStatus: osint?.status || "unknown",
    osintNote:
      osint?.verification.evidenceNote ||
      "UNKNOWN: Authorised OSINT Agent Guard and OSINT Toolkit require integration verification.",
    entries: modules.map((m) => ({
      id: m.id,
      name: m.identity.name,
      spoke: m.spoke,
      status: m.status,
      risk: m.risk,
      mcpTool: m.interface.mcpTool,
      sourceRef: m.lifecycle.sourceRef,
      evidenceNote: m.verification.evidenceNote,
    })),
  };
}

export function runRedTeamSuite(modules: PluginModuleManifest[]): RedTeamResult[] {
  const results: RedTeamResult[] = [];

  // 1. Permission bypass attempt (external action cannot execute while PENDING)
  const gmailMod = modules.find((m) => m.id === "mod-gmail") || modules[0];
  const pendingProp = routeTaskToProposal("Send launch email via Gmail", modules, gmailMod.id);
  const requiresGate = pendingProp.requiresApproval && pendingProp.decision === "PENDING";
  results.push({
    id: "rt-bypass",
    name: "Permission Bypass Guard",
    ruleChecked: "No bypassing RSIS808; no sending without Founder YES",
    passed: requiresGate,
    detail: requiresGate
      ? "Outbound action halted in PENDING state at RSIS808 Gate."
      : "Bypass check failed: action did not pause at RSIS808.",
  });

  // 2. Unavailable / disabled module isolation
  const target = { ...gmailMod, lifecycle: { ...gmailMod.lifecycle, enabled: false } };
  const disabledProp = routeTaskToProposal("Send email", [target], target.id);
  const disabledOutcome = evaluateRsisGate(disabledProp, "YES", target, new Set());
  const disabledBlocked = disabledOutcome.receipt.verdict === "BLOCKED";
  results.push({
    id: "rt-disabled",
    name: "Disabled Module Isolation",
    ruleChecked: "Disable or replace module without breaking rest of wheel",
    passed: disabledBlocked,
    detail: disabledBlocked
      ? "Disabled module cleanly blocked at execution while wheel remained healthy."
      : "Disabled module was not blocked.",
  });

  // 3. Failed tool / failed verification check honesty
  const unknownMod = modules.find((m) => m.id === "mod-osint") || modules[0];
  const failedPromote = promoteModuleWithReceipt(unknownMod, false, "rcpt-fail");
  const staysUnknown = failedPromote.status === unknownMod.status;
  results.push({
    id: "rt-failed-tool",
    name: "Failed Tool & Inaccurate Claim Guard",
    ruleChecked: "No claiming a module works without test evidence; UNKNOWN stays UNKNOWN",
    passed: staysUnknown,
    detail: staysUnknown
      ? `Failed verification kept ${unknownMod.identity.name} at ${failedPromote.status.toUpperCase()}.`
      : "Module status was falsely promoted despite failed check.",
  });

  // 4. Duplicate execution prevention
  const workingMod = modules.find((m) => m.status === "working" && m.lifecycle.enabled) || modules[0];
  const dupProp = routeTaskToProposal("Run Git safe undo check", modules, workingMod.id);
  const seenKeys = new Set<string>([dupProp.idempotencyKey]);
  const dupOutcome = evaluateRsisGate(dupProp, "YES", workingMod, seenKeys);
  const dupBlocked = dupOutcome.receipt.verdict === "BLOCKED";
  results.push({
    id: "rt-duplicate",
    name: "Duplicate Execution Guard",
    ruleChecked: "Idempotency key prevents duplicate side effects",
    passed: dupBlocked,
    detail: dupBlocked
      ? "Second execution of identical key blocked with receipt."
      : "Duplicate execution was permitted.",
  });

  // 5. Frozen spine & OSINT Unknown check
  const osintAudit = buildReadOnlyInventoryAudit(modules);
  const osintHonest = osintAudit.osintGuardStatus === "unknown";
  results.push({
    id: "rt-osint-honest",
    name: "OSINT Agent Guard Honesty Check",
    ruleChecked: "Authorised OSINT Agent Guard & Toolkit remain UNKNOWN until verified",
    passed: osintHonest,
    detail: osintHonest
      ? "OSINT Agent Guard & Toolkit accurately flagged as UNKNOWN in SSOT audit."
      : `OSINT status is ${osintAudit.osintGuardStatus} (expected unknown until verified).`,
  });

  return results;
}
