import React, { useEffect, useMemo, useState } from "react";
import { Check, Copy, Play, Power, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  PINCHY_LOOP_STEPS,
  SPOKE_ORDER,
  type InventoryAuditSummary,
} from "../../lib/wheel";
import type {
  ElephantReceipt,
  ModuleSpoke,
  ModuleStatus,
  PluginModuleManifest,
  RedTeamResult,
  RsisProposal,
} from "../../lib/wheelCatalog";
import { WheelDiagram } from "./WheelDiagram";

const QUICK_TASKS = [
  "Check Git Mastery safe undo workflow",
  "Audit OSINT Agent Guard status",
  "Draft client update in Gmail",
  "Size Llama 8B GGUF hardware budget",
];

const STATUS_LABEL: Record<ModuleStatus, string> = {
  working: "WORKING",
  connected: "CONNECTED",
  planned: "PLANNED",
  unknown: "UNKNOWN",
};

const STATUS_TEXT_CLASS: Record<ModuleStatus, string> = {
  working: "text-emerald-700 font-semibold",
  connected: "text-sky-700 font-semibold",
  planned: "text-amber-700 font-medium",
  unknown: "text-red-700 font-semibold",
};

export function PluginWheelView() {
  const [subTab, setSubTab] = useState<"wheel" | "gate" | "audit">("wheel");
  const [modules, setModules] = useState<PluginModuleManifest[]>([]);
  const [proposals, setProposals] = useState<RsisProposal[]>([]);
  const [receipts, setReceipts] = useState<ElephantReceipt[]>([]);
  const [redTeamResults, setRedTeamResults] = useState<RedTeamResult[]>([]);
  const [audit, setAudit] = useState<InventoryAuditSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const [activeSpoke, setActiveSpoke] = useState<ModuleSpoke | "All">("All");
  const [selectedModuleId, setSelectedModuleId] = useState<string>("mod-osint");
  const [taskInput, setTaskInput] = useState("");
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routing, setRouting] = useState(false);
  const [activeLoopStep, setActiveLoopStep] = useState<number>(3);
  const [copiedAudit, setCopiedAudit] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetch("/api/wheel/state")
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        if (Array.isArray(data.modules)) setModules(data.modules);
        if (Array.isArray(data.proposals)) setProposals(data.proposals);
        if (Array.isArray(data.receipts)) setReceipts(data.receipts);
        if (Array.isArray(data.redTeamResults)) setRedTeamResults(data.redTeamResults);
        if (data.audit) setAudit(data.audit);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const pendingProposals = useMemo(
    () => proposals.filter((p) => p.decision === "PENDING"),
    [proposals]
  );

  const visibleModules = useMemo(() => {
    if (activeSpoke === "All") return modules;
    return modules.filter((m) => m.spoke === activeSpoke);
  }, [modules, activeSpoke]);

  const inspectedModule = useMemo(
    () => modules.find((m) => m.id === selectedModuleId) || modules[0] || null,
    [modules, selectedModuleId]
  );

  async function handleRouteTask(e: React.FormEvent) {
    e.preventDefault();
    setRouteError(null);
    const clean = taskInput.trim();
    if (clean.length < 2) {
      setRouteError("Enter a task or instruction for Pinchy.");
      return;
    }
    setRouting(true);
    try {
      const res = await fetch("/api/wheel/route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskInput: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRouteError(data.error || "Could not route task.");
      } else if (data.proposal) {
        setProposals((prev) => [data.proposal, ...prev]);
        setSelectedModuleId(data.proposal.matchedModuleId);
        setActiveLoopStep(3); // Halted at RSIS808 Check
        setTaskInput("");
        setSubTab("gate");
      }
    } catch {
      setRouteError("Network error while routing task.");
    } finally {
      setRouting(false);
    }
  }

  async function handleRsisDecision(proposalId: string, decision: "YES" | "NO" | "LATER") {
    const res = await fetch("/api/wheel/decide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ proposalId, decision }),
    });
    const data = await res.json();
    if (res.ok && data.proposal) {
      setProposals((prev) => prev.map((p) => (p.id === proposalId ? data.proposal : p)));
      if (data.receipt) {
        setReceipts((prev) => [data.receipt, ...prev]);
      }
      setActiveLoopStep(decision === "YES" && data.receipt?.verdict === "APPROVED_EXECUTED" ? 7 : 3);
    }
  }

  async function handleToggleModule(mod: PluginModuleManifest) {
    const nextEnabled = !mod.lifecycle.enabled;
    const res = await fetch(`/api/wheel/modules/${encodeURIComponent(mod.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: nextEnabled }),
    });
    const data = await res.json();
    if (res.ok && data.module) {
      setModules((prev) => prev.map((m) => (m.id === mod.id ? data.module : m)));
      if (Array.isArray(data.receipts)) setReceipts(data.receipts);
      if (data.audit) setAudit(data.audit);
    }
  }

  async function handleVerifyModule(mod: PluginModuleManifest) {
    const res = await fetch(`/api/wheel/modules/${encodeURIComponent(mod.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ runVerify: true }),
    });
    const data = await res.json();
    if (res.ok && data.module) {
      setModules((prev) => prev.map((m) => (m.id === mod.id ? data.module : m)));
      if (Array.isArray(data.receipts)) setReceipts(data.receipts);
      if (data.audit) setAudit(data.audit);
    }
  }

  async function handleRunRedTeam() {
    const res = await fetch("/api/wheel/redteam", { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      if (Array.isArray(data.redTeamResults)) setRedTeamResults(data.redTeamResults);
      if (data.receipt) setReceipts((prev) => [data.receipt, ...prev]);
    }
  }

  async function copyAuditJson() {
    if (!audit) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(audit, null, 2));
      setCopiedAudit(true);
      setTimeout(() => setCopiedAudit(false), 1500);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div className="space-y-6">
      {/* Frozen Spine Banner & 3-Tab Switcher */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-mono text-slate-500">
            XKSH808 → Amanda / HiAi808 → Pinchy → RSIS808 · Elephant SSOT · Goldfish
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            XKSH808 Plugin Wheel — Pinchy OS
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Replaceable hub-and-spoke modules mounted on the frozen governance spine. Every outbound or unverified action pauses at RSIS808.
          </p>
        </div>

        <div
          className="flex shrink-0 overflow-x-auto gap-1 rounded-lg bg-slate-100 p-1"
          role="tablist"
          aria-label="Plugin Wheel views"
        >
          {(
            [
              { id: "wheel", label: "Wheel & Pinchy" },
              { id: "gate", label: `RSIS808 Gate (${pendingProposals.length})` },
              { id: "audit", label: "Audit & Red-Team" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={subTab === tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                subTab === tab.id
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Pinchy Intake Bar & 8-Step Loop */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Pinchy Task Intake (One-Next-Tap Router)
            </h2>
            <p className="text-xs text-slate-500">
              Pinchy identifies intent, Amanda routes the module, and RSIS808 enforces YES / NO / LATER before execution.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {pendingProposals.length} pending at RSIS808 · {receipts.length} Elephant receipts
          </span>
        </div>

        <form onSubmit={handleRouteTask} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            placeholder="Describe a task for Pinchy (e.g. Check Git Mastery safe undo or Audit OSINT Guard)..."
            aria-label="Task input for Pinchy"
            className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
          />
          <button
            type="submit"
            disabled={routing}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            {routing ? "Routing..." : "Route via Pinchy"}
          </button>
        </form>

        {routeError && (
          <p role="alert" className="text-xs text-red-600">
            {routeError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500">Quick tests:</span>
          {QUICK_TASKS.map((qt) => (
            <button
              key={qt}
              type="button"
              onClick={() => setTaskInput(qt)}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 hover:bg-slate-100"
            >
              {qt}
            </button>
          ))}
        </div>

        {/* 8-step Pinchy loop */}
        <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 sm:grid-cols-4 lg:grid-cols-8">
          {PINCHY_LOOP_STEPS.map((step, idx) => {
            const isActive = idx === activeLoopStep;
            return (
              <div
                key={step.id}
                className={`rounded-lg border px-2.5 py-2 ${
                  isActive
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700"
                }`}
              >
                <p className="text-[11px] font-semibold tabular-nums">
                  {idx + 1}. {step.label}
                </p>
                <p
                  className={`mt-0.5 truncate text-[10px] ${
                    isActive ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  {step.actor}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : (
        <>
          {subTab === "wheel" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-5">
                <WheelDiagram
                  modules={modules}
                  activeSpoke={activeSpoke}
                  onSelectSpoke={setActiveSpoke}
                />

                {inspectedModule && (
                  <section
                    aria-label="Selected module manifest"
                    className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <p className="text-xs text-slate-500">
                          {inspectedModule.spoke} Module · v{inspectedModule.identity.version} ·{" "}
                          <span className={STATUS_TEXT_CLASS[inspectedModule.status]}>
                            {STATUS_LABEL[inspectedModule.status]}
                          </span>
                        </p>
                        <h3 className="mt-1 text-base font-semibold text-slate-900">
                          {inspectedModule.identity.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleModule(inspectedModule)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                          inspectedModule.lifecycle.enabled
                            ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            : "border-red-200 bg-red-50 text-red-700"
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" />
                        {inspectedModule.lifecycle.enabled ? "Disable" : "Enable"}
                      </button>
                    </div>

                    <dl className="space-y-2.5 text-xs">
                      <div>
                        <dt className="font-semibold text-slate-700">Capability</dt>
                        <dd className="mt-0.5 text-slate-600">{inspectedModule.capability}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-700">Interface (MCP)</dt>
                        <dd className="mt-0.5 font-mono text-slate-800">
                          {inspectedModule.interface.mcpTool} · {inspectedModule.interface.inputSchema}
                        </dd>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <dt className="font-semibold text-slate-700">Access</dt>
                          <dd className="mt-0.5 text-slate-600">
                            {inspectedModule.access.credentials}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-slate-700">Risk Tier</dt>
                          <dd className="mt-0.5 font-mono uppercase text-slate-800">
                            {inspectedModule.risk}
                          </dd>
                        </div>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-700">Verification Evidence</dt>
                        <dd className="mt-0.5 text-slate-600">
                          {inspectedModule.verification.evidenceNote}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => handleVerifyModule(inspectedModule)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                      >
                        Run Goldfish Verification
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTaskInput(`Run ${inspectedModule.identity.name} check`);
                        }}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                      >
                        Prepare Task
                      </button>
                    </div>
                  </section>
                )}
              </div>

              <div className="space-y-4 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(["All", ...SPOKE_ORDER] as const).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setActiveSpoke(sp)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                          activeSpoke === sp
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {sp}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {visibleModules.length} modules
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {visibleModules.map((mod) => {
                    const isSelected = inspectedModule?.id === mod.id;
                    return (
                      <article
                        key={mod.id}
                        className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                          isSelected
                            ? "border-slate-900 bg-white"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        } ${!mod.lifecycle.enabled ? "opacity-60" : ""}`}
                      >
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-xs text-slate-500">
                              {mod.spoke} · {mod.risk.toUpperCase()}
                            </p>
                            <span className={`text-[11px] font-mono ${STATUS_TEXT_CLASS[mod.status]}`}>
                              {mod.lifecycle.enabled ? STATUS_LABEL[mod.status] : "DISABLED"}
                            </span>
                          </div>
                          <h3 className="mt-1 text-sm font-semibold text-slate-900">
                            {mod.identity.name}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                            {mod.capability}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                          <span className="truncate font-mono text-[11px] text-slate-500">
                            {mod.interface.mcpTool}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedModuleId(mod.id)}
                            className="text-xs font-medium text-slate-900 hover:underline whitespace-nowrap shrink-0"
                          >
                            Manifest
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {subTab === "gate" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section className="space-y-4 lg:col-span-6">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-base font-semibold text-slate-900">
                    RSIS808 Governance Gate Queue
                  </h2>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {pendingProposals.length} awaiting Founder tap
                  </span>
                </div>

                {proposals.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                    No tasks routed yet. Use Pinchy Task Intake above to propose an action.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {proposals.map((prop) => (
                      <article
                        key={prop.id}
                        data-testid="rsis-proposal-card"
                        className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-xs text-slate-500">
                            {prop.matchedSpoke} · Risk: {prop.risk.toUpperCase()} ·{" "}
                            <span className="font-semibold text-slate-800">{prop.decision}</span>
                          </p>
                          <span className="font-mono text-[11px] text-slate-400">
                            {prop.matchedModuleName}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-slate-900">{prop.taskInput}</h3>
                          <p className="mt-1 text-xs text-slate-600">{prop.amandaRoute}</p>
                        </div>

                        {prop.blockedReason && (
                          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                            {prop.blockedReason}
                          </p>
                        )}

                        {prop.decision === "PENDING" && (
                          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                            <button
                              type="button"
                              onClick={() => handleRsisDecision(prop.id, "YES")}
                              className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                            >
                              YES · Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRsisDecision(prop.id, "NO")}
                              className="rounded-lg border border-red-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                            >
                              NO · Deny
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRsisDecision(prop.id, "LATER")}
                              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              LATER
                            </button>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-4 lg:col-span-6">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-base font-semibold text-slate-900">
                    Elephant SSOT Evidence Receipts
                  </h2>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {receipts.length} logged
                  </span>
                </div>
                <div className="space-y-3">
                  {receipts.map((rcpt) => (
                    <article
                      key={rcpt.id}
                      data-testid="elephant-receipt-card"
                      className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-900">
                          {rcpt.verdict}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {rcpt.moduleName}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-800">{rcpt.summary}</p>
                      <p className="text-xs text-slate-600">Goldfish: {rcpt.goldfishCheck}</p>
                      <p className="text-xs text-slate-500">Boomerang: {rcpt.boomerangAudit}</p>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          )}

          {subTab === "audit" && (
            <div className="space-y-6">
              {/* Red-Team Governance & Safety Verification */}
              <section className="space-y-4">
                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Red-Team Governance &amp; Safety Verification
                    </h2>
                    <p className="mt-1 text-xs text-slate-600">
                      Tests RSIS808 permission bypass blocks, disabled module isolation, failed verification honesty, duplicate execution guards, and OSINT UNKNOWN integrity.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunRedTeam}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Run Red-Team Suite
                  </button>
                </div>

                {redTeamResults.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {redTeamResults.map((res) => (
                      <article
                        key={res.id}
                        data-testid="redteam-result-card"
                        className="rounded-xl border border-slate-200 bg-white p-5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-slate-900">{res.name}</h3>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-mono font-semibold ${
                              res.passed ? "text-emerald-700" : "text-red-700"
                            }`}
                          >
                            {res.passed ? (
                              <ShieldCheck className="h-3.5 w-3.5" />
                            ) : (
                              <ShieldAlert className="h-3.5 w-3.5" />
                            )}
                            {res.passed ? "PASS" : "FAIL"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">Rule: {res.ruleChecked}</p>
                        <p className="text-xs text-slate-700">{res.detail}</p>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {audit && (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                    {[
                      { label: "Total Modules", value: audit.totalModules },
                      { label: "Working (Verified)", value: audit.byStatus.working },
                      { label: "Connected", value: audit.byStatus.connected },
                      { label: "Planned", value: audit.byStatus.planned },
                      { label: "Unknown", value: audit.byStatus.unknown },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-xl border border-slate-200 bg-white p-4"
                      >
                        <p className="text-xs text-slate-500">{stat.label}</p>
                        <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Read-Only Integration Finding: Authorised OSINT Agent Guard &amp; Toolkit
                      </h2>
                      <p className="mt-1 text-xs text-slate-700">{audit.osintNote}</p>
                    </div>
                    <button
                      type="button"
                      onClick={copyAuditJson}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      {copiedAudit ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedAudit ? "Copied Audit JSON" : "Export Audit JSON"}
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Module</th>
                          <th className="px-4 py-3 font-semibold">Spoke</th>
                          <th className="px-4 py-3 font-semibold">Status</th>
                          <th className="px-4 py-3 font-semibold">Risk</th>
                          <th className="px-4 py-3 font-semibold">MCP Interface</th>
                          <th className="px-4 py-3 font-semibold">Audit Evidence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {audit.entries.map((row) => (
                          <tr key={row.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-2.5 font-medium text-slate-900 whitespace-nowrap">
                              {row.name}
                            </td>
                            <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap">
                              {row.spoke}
                            </td>
                            <td className={`px-4 py-2.5 font-mono whitespace-nowrap ${STATUS_TEXT_CLASS[row.status]}`}>
                              {row.status.toUpperCase()}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-slate-600 uppercase whitespace-nowrap">
                              {row.risk}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-slate-700 whitespace-nowrap">
                              {row.mcpTool}
                            </td>
                            <td className="px-4 py-2.5 text-slate-600">{row.evidenceNote}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
