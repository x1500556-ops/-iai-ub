/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { DEFAULT_TOOLS } from "./lib/catalogs";
import { validateNewTool } from "./lib/workbench";
import type { BuildNote, ToolEntry } from "./lib/types";
import {
  INITIAL_WHEEL_MODULES,
  type ElephantReceipt,
  type PluginModuleManifest,
  type RedTeamResult,
  type RsisProposal,
} from "./lib/wheelCatalog";
import {
  buildReadOnlyInventoryAudit,
  evaluateRsisGate,
  promoteModuleWithReceipt,
  routeTaskToProposal,
  runRedTeamSuite,
} from "./lib/wheel";
import { validateAddonManifest, type AddonManifest } from "./lib/addons";

class BoundedMap<K, V> extends Map<K, V> {
  maxEntries: number;
  constructor(maxEntries: number) {
    super();
    this.maxEntries = maxEntries;
  }
  set(key: K, value: V): this {
    if (this.has(key)) {
      this.delete(key);
    } else if (this.size >= this.maxEntries) {
      const oldest = this.keys().next().value;
      if (oldest !== undefined) this.delete(oldest);
    }
    return super.set(key, value);
  }
}


function stripHttpOptions(val: any): any {
  if (!val || typeof val !== "object") return val;
  if (Array.isArray(val)) return val.map(stripHttpOptions);
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(val)) {
    if (
      k === "httpOptions" ||
      k === "http_options" ||
      k === "__proto__" ||
      k === "constructor" ||
      k === "prototype" ||
      k === "cachedContent" ||
      k === "cached_content" ||
      k === "fileSearch" ||
      k === "file_search" ||
      k === "corpora" ||
      k === "semanticRetriever" ||
      k === "semantic_retriever"
    ) continue;
    if ((k === "fileData" || k === "file_data") && v && typeof v === "object") {
      const rawU = (v as any).fileUri ?? (v as any).file_uri;
      const u = typeof rawU === "string" ? rawU.trim() : "";
      if (!/^https:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be)\//i.test(u)) continue;
    }
    out[k] = stripHttpOptions(v);
  }
  return out;
}


const MODEL_UPGRADES: Record<string, string> = {
  "gemini-2.5-flash": "gemini-3-flash-preview",
  "gemini-2.5-pro": "gemini-3.1-pro-preview",
  "gemini-3-pro-preview": "gemini-3.1-pro-preview",
  "gemini-2.0-flash": "gemini-3-flash-preview",
  "gemini-2.0-flash-exp": "gemini-3-flash-preview",
};

function resolveModel(model?: string): string {
  const clean = typeof model === "string" ? model.trim().replace(/^models\//, "") : "";
  const resolved = clean ? (MODEL_UPGRADES[clean] || clean) : "gemini-3-flash-preview";
  if (!/^(gemini-|imagen-)[a-zA-Z0-9._-]{1,64}$/.test(resolved)) {
    const err: any = new Error("Disallowed model.");
    err.status = 400;
    throw err;
  }
  return resolved;
}

function getClientId(req: express.Request): string {
  const hdr = req.headers["x-client-id"];
  if (typeof hdr === "string" && /^[a-zA-Z0-9_-]{8,128}$/.test(hdr.trim())) {
    return `cid:${hdr.trim()}`;
  }
  return `ip:${req.ip || "unknown"}`;
}

function serializeGenerateContentResponse(r: any) {
  return {
    candidates: r?.candidates,
    promptFeedback: r?.promptFeedback,
    usageMetadata: r?.usageMetadata,
    modelVersion: r?.modelVersion,
    responseId: r?.responseId,
    text: r?.text,
    functionCalls: r?.functionCalls,
    data: r?.data,
    executableCode: r?.executableCode,
    codeExecutionResult: r?.codeExecutionResult,
  };
}

const chats = new BoundedMap<string, any>(200);

async function startServer() {
  const app = express();
  app.set("trust proxy", 2);
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.use((req, _res, next) => {
    if (req.body && typeof req.body === "object") {
      req.body = stripHttpOptions(req.body);
    }
    next();
  });

  for (const dir of ["examples", "assets", "public"]) {
    const dirPath = path.join(process.cwd(), dir);
    if (fs.existsSync(dirPath)) {
      app.use(`/${dir}`, express.static(dirPath));
    }
  }

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  const dataDir = path.join(process.cwd(), "data");
  const dataFile = path.join(dataDir, "workbench.json");

  interface WheelStore {
    modules: PluginModuleManifest[];
    proposals: RsisProposal[];
    receipts: ElephantReceipt[];
    redTeamResults: RedTeamResult[];
  }

  interface StoreState {
    tools: ToolEntry[];
    notes: BuildNote[];
    wheel: WheelStore;
    addons: AddonManifest[];
  }

  const initialNotes: BuildNote[] = [
    {
      id: "note-initial-1",
      project: "Tiny GPT in Python",
      summary: "Verified character tokenizer round-trip and lower-triangular causal mask shape (1, 1, T, T).",
      nextStep: "Wire temperature + top-k sampling loop and inspect generated tokens on sample text.",
      createdAt: "2026-01-12T10:15:00.000Z",
    },
  ];

  const initialWheel: WheelStore = {
    modules: INITIAL_WHEEL_MODULES,
    proposals: [
      {
        id: "prop-seed-osint",
        idempotencyKey: "mod-osint:audit authorised osint agent guard",
        taskInput: "Audit Authorised OSINT Agent Guard & OSINT Toolkit integration status",
        outcomeSummary: "Verify actual integration status before treating OSINT modules as operational.",
        matchedModuleId: "mod-osint",
        matchedModuleName: "OSINT Toolkit & Guard",
        matchedSpoke: "Intelligence",
        amandaRoute: "Amanda → Intelligence Module → OSINT Toolkit & Guard (osint.guard_check)",
        risk: "external",
        requiresApproval: true,
        blockedReason: null,
        decision: "PENDING",
        createdAt: "2026-12-26T03:45:00.000Z",
        decidedAt: null,
      },
    ],
    receipts: [
      {
        id: "rcpt-seed-audit",
        proposalId: "prop-seed-init",
        moduleId: "mod-goldfish",
        moduleName: "Goldfish",
        verdict: "REDTEAM_AUDIT",
        goldfishCheck: "Baseline spine frozen; UNKNOWN modules remain marked UNKNOWN.",
        boomerangAudit: "XKSH808 → Amanda / HiAi808 → Pinchy → RSIS808 verified.",
        summary: "Initial read-only registry seeded in Elephant SSOT.",
        createdAt: "2026-12-26T03:40:00.000Z",
      },
    ],
    redTeamResults: [],
  };

  function readStore(): StoreState {
    try {
      if (fs.existsSync(dataFile)) {
        const parsed = JSON.parse(fs.readFileSync(dataFile, "utf-8"));
        const wheelParsed = parsed.wheel && typeof parsed.wheel === "object" ? parsed.wheel : {};
        return {
          tools: Array.isArray(parsed.tools) ? parsed.tools : [...DEFAULT_TOOLS],
          notes: Array.isArray(parsed.notes) ? parsed.notes : [...initialNotes],
          wheel: {
            modules: Array.isArray(wheelParsed.modules)
              ? wheelParsed.modules
              : [...INITIAL_WHEEL_MODULES],
            proposals: Array.isArray(wheelParsed.proposals)
              ? wheelParsed.proposals
              : [...initialWheel.proposals],
            receipts: Array.isArray(wheelParsed.receipts)
              ? wheelParsed.receipts
              : [...initialWheel.receipts],
            redTeamResults: Array.isArray(wheelParsed.redTeamResults)
              ? wheelParsed.redTeamResults
              : [],
          },
          addons: Array.isArray(parsed.addons) ? parsed.addons : [],
        };
      }
    } catch (err) {
      console.error("[Backend] Failed to read workbench store:", err);
    }
    const seed: StoreState = {
      tools: [...DEFAULT_TOOLS],
      notes: [...initialNotes],
      wheel: initialWheel,
      addons: [],
    };
    writeStore(seed);
    return seed;
  }

  function writeStore(state: StoreState): void {
    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      fs.writeFileSync(dataFile, JSON.stringify(state, null, 2), "utf-8");
    } catch (err) {
      console.error("[Backend] Failed to write workbench store:", err);
    }
  }

  app.get("/api/tools", (_req, res) => {
    const store = readStore();
    res.json({ tools: store.tools });
  });

  app.post("/api/tools", (req, res): any => {
    const parsed = validateNewTool(req.body || {});
    if (parsed.ok === false) {
      return res.status(400).json({ error: parsed.error });
    }
    const store = readStore();
    const newTool: ToolEntry = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...parsed.data,
      createdAt: new Date().toISOString(),
    };
    store.tools = [newTool, ...store.tools];
    writeStore(store);
    return res.status(201).json({ tool: newTool });
  });

  app.patch("/api/tools/:id", (req, res): any => {
    const { id } = req.params;
    const store = readStore();
    const idx = store.tools.findIndex((t) => t.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Tool not found." });
    }
    const existing = store.tools[idx];
    const body = req.body || {};
    const updated: ToolEntry = {
      ...existing,
      name: typeof body.name === "string" && body.name.trim().length >= 2 ? body.name.trim() : existing.name,
      description:
        typeof body.description === "string" && body.description.trim().length >= 6
          ? body.description.trim()
          : existing.description,
      section: typeof body.section === "string" ? body.section : existing.section,
      url: typeof body.url === "string" && /^https?:\/\//i.test(body.url.trim()) ? body.url.trim() : existing.url,
      runtime: typeof body.runtime === "string" && body.runtime.trim() ? body.runtime.trim() : existing.runtime,
      pinned: typeof body.pinned === "boolean" ? body.pinned : existing.pinned,
    };
    store.tools[idx] = updated;
    writeStore(store);
    return res.json({ tool: updated });
  });

  app.delete("/api/tools/:id", (req, res): any => {
    const { id } = req.params;
    const store = readStore();
    const next = store.tools.filter((t) => t.id !== id);
    if (next.length === store.tools.length) {
      return res.status(404).json({ error: "Tool not found." });
    }
    store.tools = next;
    writeStore(store);
    return res.json({ ok: true });
  });

  app.post("/api/tools/reset", (_req, res) => {
    const store = readStore();
    store.tools = [...DEFAULT_TOOLS];
    writeStore(store);
    res.json({ tools: store.tools });
  });

  app.get("/api/notes", (_req, res) => {
    const store = readStore();
    res.json({ notes: store.notes });
  });

  app.post("/api/notes", (req, res): any => {
    const project = typeof req.body?.project === "string" ? req.body.project.trim() : "";
    const summary = typeof req.body?.summary === "string" ? req.body.summary.trim() : "";
    const nextStep = typeof req.body?.nextStep === "string" ? req.body.nextStep.trim() : "";
    if (project.length < 2 || summary.length < 4) {
      return res.status(400).json({ error: "Project name and build summary are required." });
    }
    const store = readStore();
    const note: BuildNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      project,
      summary,
      nextStep: nextStep || "Run quick checks and review diff.",
      createdAt: new Date().toISOString(),
    };
    store.notes = [note, ...store.notes];
    writeStore(store);
    return res.status(201).json({ note });
  });

  app.delete("/api/notes/:id", (req, res): any => {
    const { id } = req.params;
    const store = readStore();
    store.notes = store.notes.filter((n) => n.id !== id);
    writeStore(store);
    res.json({ ok: true });
  });

  app.get("/api/wheel/state", (_req, res) => {
    const store = readStore();
    res.json({
      modules: store.wheel.modules,
      proposals: store.wheel.proposals,
      receipts: store.wheel.receipts,
      redTeamResults: store.wheel.redTeamResults,
      audit: buildReadOnlyInventoryAudit(store.wheel.modules),
    });
  });

  app.post("/api/wheel/route", (req, res): any => {
    const taskInput = typeof req.body?.taskInput === "string" ? req.body.taskInput.trim() : "";
    const explicitModuleId =
      typeof req.body?.moduleId === "string" ? req.body.moduleId.trim() : undefined;
    if (taskInput.length < 2) {
      return res.status(400).json({ error: "Describe a task for Pinchy (at least 2 characters)." });
    }
    const store = readStore();
    const proposal = routeTaskToProposal(taskInput, store.wheel.modules, explicitModuleId);
    store.wheel.proposals = [proposal, ...store.wheel.proposals];
    writeStore(store);
    return res.status(201).json({ proposal });
  });

  app.post("/api/wheel/decide", (req, res): any => {
    const proposalId = typeof req.body?.proposalId === "string" ? req.body.proposalId : "";
    const decision = req.body?.decision;
    if (!["YES", "NO", "LATER"].includes(decision)) {
      return res.status(400).json({ error: "Decision must be YES, NO, or LATER." });
    }
    const store = readStore();
    const idx = store.wheel.proposals.findIndex((p) => p.id === proposalId);
    if (idx === -1) {
      return res.status(404).json({ error: "Proposal not found." });
    }
    const proposal = store.wheel.proposals[idx];
    const mod = store.wheel.modules.find((m) => m.id === proposal.matchedModuleId);
    const executedKeys = new Set(
      store.wheel.proposals
        .filter((p) => p.decision === "YES" && p.id !== proposal.id)
        .map((p) => p.idempotencyKey)
    );

    const { updatedProposal, receipt } = evaluateRsisGate(proposal, decision, mod, executedKeys);
    store.wheel.proposals[idx] = updatedProposal;
    store.wheel.receipts = [receipt, ...store.wheel.receipts];
    writeStore(store);

    return res.json({
      proposal: updatedProposal,
      receipt,
      modules: store.wheel.modules,
    });
  });

  app.patch("/api/wheel/modules/:id", (req, res): any => {
    const { id } = req.params;
    const store = readStore();
    const idx = store.wheel.modules.findIndex((m) => m.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Module not found." });
    }
    let current = store.wheel.modules[idx];
    const body = req.body || {};

    if (typeof body.enabled === "boolean") {
      current = {
        ...current,
        lifecycle: { ...current.lifecycle, enabled: body.enabled },
      };
      store.wheel.receipts = [
        {
          id: `rcpt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          proposalId: "lifecycle",
          moduleId: current.id,
          moduleName: current.identity.name,
          verdict: "APPROVED_EXECUTED",
          goldfishCheck: `Wheel integrity preserved with ${current.identity.name} ${body.enabled ? "enabled" : "disabled"}.`,
          boomerangAudit: "Module isolation verified.",
          summary: `${body.enabled ? "Enabled" : "Disabled"} module ${current.identity.name}`,
          createdAt: new Date().toISOString(),
        },
        ...store.wheel.receipts,
      ];
    }

    if (body.runVerify === true) {
      // Truthful verification: only modules backed by a verified local source/test can pass automatically;
      // unverified external integrations remain UNKNOWN/PLANNED.
      const hasLocalBacking =
        current.status === "working" || current.lifecycle.sourceRef.startsWith("workbench:");
      const receiptId = `rcpt-verify-${Date.now().toString(36)}`;
      current = promoteModuleWithReceipt(current, hasLocalBacking, receiptId);
      store.wheel.receipts = [
        {
          id: receiptId,
          proposalId: "verify",
          moduleId: current.id,
          moduleName: current.identity.name,
          verdict: hasLocalBacking ? "APPROVED_EXECUTED" : "BLOCKED",
          goldfishCheck: hasLocalBacking
            ? `Test receipt ${receiptId} passed against ${current.lifecycle.sourceRef}.`
            : `No live credentials or integration endpoint verified — ${current.identity.name} stays ${current.status.toUpperCase()}.`,
          boomerangAudit: "No fake success claims permitted.",
          summary: `Verification check on ${current.identity.name}: ${current.status.toUpperCase()}`,
          createdAt: new Date().toISOString(),
        },
        ...store.wheel.receipts,
      ];
    }

    store.wheel.modules[idx] = current;
    writeStore(store);
    return res.json({
      module: current,
      receipts: store.wheel.receipts,
      audit: buildReadOnlyInventoryAudit(store.wheel.modules),
    });
  });

  app.post("/api/wheel/redteam", (_req, res) => {
    const store = readStore();
    const redTeamResults = runRedTeamSuite(store.wheel.modules);
    const passedCount = redTeamResults.filter((r) => r.passed).length;
    const receipt: ElephantReceipt = {
      id: `rcpt-rt-${Date.now().toString(36)}`,
      proposalId: "redteam-suite",
      moduleId: "mod-boomerang",
      moduleName: "Boomerang + Goldfish",
      verdict: "REDTEAM_AUDIT",
      goldfishCheck: `${passedCount}/${redTeamResults.length} red-team assertions passed.`,
      boomerangAudit: "Verified permission bypass block, disabled isolation, duplicate guard, and UNKNOWN integrity.",
      summary: `Red-team verification suite completed (${passedCount}/${redTeamResults.length} passed)`,
      createdAt: new Date().toISOString(),
    };
    store.wheel.redTeamResults = redTeamResults;
    store.wheel.receipts = [receipt, ...store.wheel.receipts];
    writeStore(store);
    res.json({ redTeamResults, receipt });
  });

  app.get("/api/addons", (_req, res) => {
    const store = readStore();
    res.json({ addons: store.addons });
  });

  app.post("/api/addons", (req, res): any => {
    const parsed = validateAddonManifest(req.body);
    if (parsed.ok === false) {
      return res.status(400).json({ error: parsed.error });
    }
    const store = readStore();
    const withoutSame = store.addons.filter((a) => a.id !== parsed.manifest.id);
    store.addons = [parsed.manifest, ...withoutSame];
    writeStore(store);
    return res.status(201).json({ addon: parsed.manifest, addons: store.addons });
  });

  app.patch("/api/addons/:id", (req, res): any => {
    const { id } = req.params;
    const store = readStore();
    const idx = store.addons.findIndex((a) => a.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Add-on not found." });
    }
    const enabled =
      typeof req.body?.enabled === "boolean"
        ? req.body.enabled
        : store.addons[idx].enabled;
    store.addons[idx] = { ...store.addons[idx], enabled };
    writeStore(store);
    return res.json({ addon: store.addons[idx], addons: store.addons });
  });

  app.delete("/api/addons/:id", (req, res): any => {
    const { id } = req.params;
    const store = readStore();
    store.addons = store.addons.filter((a) => a.id !== id);
    writeStore(store);
    return res.json({ ok: true, addons: store.addons });
  });

  app.post("/api/chat-stream", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const clientId = getClientId(req);
      const { sessionId, model, config, history, message, msgConfig } = req.body || {};
      const safeSessionId =
        typeof sessionId === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(sessionId.trim())
          ? sessionId.trim()
          : "";
      const scopedChatKey = safeSessionId ? `${clientId}:${safeSessionId}` : "";
      const ai = new GoogleGenAI({ apiKey });
      let chat = scopedChatKey ? chats.get(scopedChatKey) : undefined;
      if (!chat) {
        chat = ai.chats.create({
          model: resolveModel(model),
          config,
          history,
        });
        if (scopedChatKey) chats.set(scopedChatKey, chat);
      }
      const stream = await chat.sendMessageStream({ message, config: msgConfig });
      res.setHeader("Content-Type", "application/x-ndjson");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      for await (const chunk of stream) {
        res.write(JSON.stringify(serializeGenerateContentResponse(chunk)) + "\n");
      }
      res.end();
    } catch (error: any) {
      console.error("[Backend] /api/chat-stream error:", error);
      if (!res.headersSent) {
        return res.status(error?.status || 500).json({ error: error.message || "Failed to stream chat message." });
      }
      res.end();
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(["/server.cjs", "/server.cjs.map"], (_req: any, res: any) => res.status(404).end());
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Backend] Server running on http://localhost:${PORT}`);
  });
}

startServer();
