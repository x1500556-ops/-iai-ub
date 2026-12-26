import React, { useMemo, useState } from "react";
import { Check, Copy, Play, Puzzle, RotateCcw, Search, Sparkles, Terminal } from "lucide-react";
import { mergePlaygroundAddons, type AddonManifest } from "../../lib/addons";
import {
  CODECRAFTER_TRACKS,
  COMPOSIO_ACTIONS,
  GIT_TRICKS,
  buildComposioSnippet,
  evaluateStageCode,
  filterGitTricks,
  type GitTrickItem,
  type StageCheckResult,
} from "../../lib/codecrafter";

type PlaygroundTab = "stage" | "composio" | "git";
type GitCategory = GitTrickItem["category"] | "All";

const GIT_CATEGORIES: GitCategory[] = ["All", "Workflow", "Recovery", "History", "Debugging"];

interface CodeCrafterPlaygroundProps {
  addons?: AddonManifest[];
  onOpenAddonManager?: () => void;
}

export function CodeCrafterPlayground({
  addons = [],
  onOpenAddonManager,
}: CodeCrafterPlaygroundProps) {
  const [activeTab, setActiveTab] = useState<PlaygroundTab>("stage");

  const merged = useMemo(
    () =>
      mergePlaygroundAddons({
        baseTracks: CODECRAFTER_TRACKS,
        baseActions: COMPOSIO_ACTIONS,
        baseTricks: GIT_TRICKS,
        addons,
      }),
    [addons]
  );

  // Builder Stage state
  const [trackId, setTrackId] = useState<string>(CODECRAFTER_TRACKS[0].id);
  const [stageNum, setStageNum] = useState<number>(CODECRAFTER_TRACKS[0].stages[0].stage);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [checkResult, setCheckResult] = useState<StageCheckResult | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Optional Gemini AI Helper state
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiResponse, setAiResponse] = useState<string>("");
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Composio state
  const [selectedActionIds, setSelectedActionIds] = useState<string[]>(["github-issue"]);
  const [sdkLang, setSdkLang] = useState<"python" | "typescript">("python");
  const [copiedSdk, setCopiedSdk] = useState(false);
  const [dryRunOutput, setDryRunOutput] = useState<string | null>(null);

  // Git Tricks state
  const [gitQuery, setGitQuery] = useState("");
  const [gitCategory, setGitCategory] = useState<GitCategory>("All");
  const [copiedTrickId, setCopiedTrickId] = useState<string | null>(null);

  const activeTrack = useMemo(
    () => merged.tracks.find((t) => t.id === trackId) || merged.tracks[0],
    [merged.tracks, trackId]
  );

  const activeStage = useMemo(
    () => activeTrack.stages.find((s) => s.stage === stageNum) || activeTrack.stages[0],
    [activeTrack, stageNum]
  );

  const draftKey = `${activeTrack.id}:${activeStage.stage}`;
  const currentCode = drafts[draftKey] ?? activeStage.starterCode;

  const selectedActions = useMemo(
    () => merged.actions.filter((a) => selectedActionIds.includes(a.id)),
    [merged.actions, selectedActionIds]
  );

  const composioSnippet = useMemo(
    () =>
      buildComposioSnippet(
        sdkLang,
        selectedActions.map((a) => a.action)
      ),
    [sdkLang, selectedActions]
  );

  const filteredTricks = useMemo(
    () => filterGitTricks(merged.tricks, gitQuery, gitCategory),
    [merged.tricks, gitQuery, gitCategory]
  );

  function selectTrack(nextTrackId: string) {
    const next = merged.tracks.find((t) => t.id === nextTrackId) || merged.tracks[0];
    setTrackId(next.id);
    setStageNum(next.stages[0].stage);
    setCheckResult(null);
    setShowHint(false);
    setAiResponse("");
    setAiNotice(null);
  }

  function selectStage(nextStage: number) {
    setStageNum(nextStage);
    setCheckResult(null);
    setShowHint(false);
    setAiResponse("");
    setAiNotice(null);
  }

  function handleRunCheck() {
    const result = evaluateStageCode(activeStage, currentCode);
    setCheckResult(result);
  }

  function handleResetStarter() {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[draftKey];
      return next;
    });
    setCheckResult(null);
  }

  async function handleAskAiHelper(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setAiLoading(true);
    setAiResponse("");
    setAiNotice(null);

    const promptText = [
      `Track: ${activeTrack.name} (${activeTrack.language})`,
      `Stage ${activeStage.stage}: ${activeStage.title}`,
      `Goal: ${activeStage.goal}`,
      aiQuestion.trim() ? `Question: ${aiQuestion.trim()}` : "Review this stage snippet and suggest the next step concisely.",
      "",
      "Code:",
      currentCode,
    ].join("\n");

    try {
      const res = await fetch("/api/chat-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "gemini-3-flash-preview",
          message: promptText,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setAiNotice(
          errData?.error ||
            "Cloud AI is unavailable without GEMINI_API_KEY. Showing the deterministic stage guide instead."
        );
        setShowHint(true);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setAiNotice("Streaming unavailable; check the stage hint below.");
        return;
      }

      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const parsed = JSON.parse(line);
            if (typeof parsed.text === "string" && parsed.text.length > 0) {
              setAiResponse((prev) => prev + parsed.text);
            }
          } catch {
            // Skip malformed NDJSON chunk
          }
        }
      }
    } catch {
      setAiNotice("Could not reach AI endpoint. Showing the local stage hint instead.");
      setShowHint(true);
    } finally {
      setAiLoading(false);
    }
  }

  function toggleComposioAction(id: string) {
    setSelectedActionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setDryRunOutput(null);
  }

  function handleDryRunAction() {
    const primary = selectedActions[0] || merged.actions[0];
    const envelope = {
      mode: "DRY_RUN_PREVIEW",
      executedExternally: false,
      note: "No external API call made — connect a real Composio API key & entity auth before live execution.",
      selectedTools: selectedActions.map((a) => a.action),
      primaryAction: primary.action,
      app: primary.app,
      payload: primary.samplePayload,
    };
    setDryRunOutput(JSON.stringify(envelope, null, 2));
  }

  async function copyText(text: string, onDone: () => void) {
    try {
      await navigator.clipboard.writeText(text);
      onDone();
    } catch {
      // Clipboard blocked in non-secure context
    }
  }

  return (
    <div className="space-y-6">
      {/* Compact Header & 3-Tab Switcher */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-mono text-slate-500">
            CodeCrafter.io Systems Practice · Composio Toolsets · Git Mastery
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            CodeCrafter AI Builder Playground
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Build core systems stage by stage, wire Composio agent toolkits cleanly, and keep fast Git recovery tricks on hand.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenAddonManager && (
            <button
              type="button"
              onClick={onOpenAddonManager}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Puzzle className="h-3.5 w-3.5" />
              Add-Ons ({addons.filter((a) => a.enabled).length})
            </button>
          )}
          <div
            className="flex shrink-0 overflow-x-auto gap-1 rounded-lg bg-slate-100 p-1"
            role="tablist"
            aria-label="CodeCrafter Playground sections"
          >
            {(
              [
                { id: "stage", label: "Builder Stage" },
                { id: "composio", label: "Composio Tools" },
                { id: "git", label: "Git Tricks" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TAB 1: Builder Stage */}
      {activeTab === "stage" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Rail: Track & Stage Picker */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Challenge Tracks
              </h2>
              <div className="space-y-2">
                {merged.tracks.map((track) => {
                  const isActive = track.id === activeTrack.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => selectTrack(track.id)}
                      className={`w-full rounded-lg border p-3 text-left transition-colors ${
                        isActive
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold">{track.name}</span>
                        <span
                          className={`text-[11px] font-mono ${
                            isActive ? "text-slate-300" : "text-slate-500"
                          }`}
                        >
                          {track.language} · {track.stages.length}st
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-xs leading-relaxed ${
                          isActive ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {track.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Stages · {activeTrack.name}
              </h2>
              <div className="space-y-1.5">
                {activeTrack.stages.map((st) => {
                  const selected = st.stage === activeStage.stage;
                  return (
                    <button
                      key={st.stage}
                      type="button"
                      onClick={() => selectStage(st.stage)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        selected
                          ? "border-slate-900 bg-slate-50 font-semibold text-slate-900"
                          : "border-slate-200 bg-white text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <span>
                        Stage {st.stage}: {st.title}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {st.requiredPatterns.length} checks
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Main Area: Code Editor, Stage Check & AI Helper */}
          <section className="space-y-4 lg:col-span-8">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-mono text-slate-500">
                    {activeTrack.name} · Stage {activeStage.stage} · {activeTrack.language}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">
                    {activeStage.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{activeStage.goal}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    {showHint ? "Hide Hint" : "Show Hint"}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetStarter}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>
              </div>

              {showHint && (
                <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-slate-800 space-y-1">
                  <p>
                    <span className="font-semibold">Stage Hint:</span> {activeStage.hint}
                  </p>
                  <p className="font-mono text-[11px] text-slate-600">
                    Expected tokens: {activeStage.requiredPatterns.join(" · ")}
                  </p>
                </div>
              )}

              <div>
                <label htmlFor="codecrafter-editor" className="sr-only">
                  Stage code editor
                </label>
                <textarea
                  id="codecrafter-editor"
                  value={currentCode}
                  onChange={(e) =>
                    setDrafts((prev) => ({ ...prev, [draftKey]: e.target.value }))
                  }
                  spellCheck={false}
                  rows={10}
                  className="w-full rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 outline-none focus:border-slate-900"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleRunCheck}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run Stage Check
                </button>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {activeStage.requiredPatterns.length} deterministic checks
                </span>
              </div>

              {checkResult && (
                <div
                  data-testid="stage-check-result"
                  className={`rounded-lg border px-4 py-3 text-xs space-y-1 ${
                    checkResult.passed
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-red-200 bg-red-50 text-red-900"
                  }`}
                >
                  <p className="font-semibold">{checkResult.message}</p>
                  {!checkResult.passed && checkResult.missing.length > 0 && (
                    <p className="font-mono text-[11px]">
                      Missing patterns: {checkResult.missing.join(", ")}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* AI Builder Helper */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  AI Builder Helper
                </h3>
                <span className="text-xs text-slate-500">
                  Uses Gemini stream when configured
                </span>
              </div>

              <form onSubmit={handleAskAiHelper} className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Ask about this stage, edge cases, or how to test locally..."
                  aria-label="Ask AI Builder Helper"
                  className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-slate-900"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {aiLoading ? "Thinking..." : "Ask AI Helper"}
                </button>
              </form>

              {aiNotice && (
                <p role="status" className="text-xs text-amber-800">
                  {aiNotice}
                </p>
              )}

              {aiResponse && (
                <pre className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-800">
                  {aiResponse}
                </pre>
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Composio Tools */}
      {activeTab === "composio" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="space-y-3 lg:col-span-5">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Select Composio Actions
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {selectedActionIds.length} selected
              </span>
            </div>

            <div className="space-y-2.5">
              {merged.actions.map((spec) => {
                const checked = selectedActionIds.includes(spec.id);
                return (
                  <button
                    key={spec.id}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleComposioAction(spec.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-colors ${
                      checked
                        ? "border-slate-900 bg-white"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500">
                        {spec.app} · {checked ? "Included" : "Tap to add"}
                      </span>
                      <span
                        className={`font-mono text-[11px] ${
                          checked ? "font-semibold text-emerald-700" : "text-slate-400"
                        }`}
                      >
                        {checked ? "ACTIVE" : "OFF"}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs font-semibold text-slate-900">
                      {spec.action}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">{spec.description}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-4 lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Generated Composio ToolSet Snippet
                  </h2>
                  <p className="text-xs text-slate-500">
                    Wire selected actions into an OpenAI or agent runner loop.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setSdkLang("python")}
                      className={`rounded-md px-2.5 py-1 font-medium ${
                        sdkLang === "python"
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600"
                      }`}
                    >
                      Python
                    </button>
                    <button
                      type="button"
                      onClick={() => setSdkLang("typescript")}
                      className={`rounded-md px-2.5 py-1 font-medium ${
                        sdkLang === "typescript"
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600"
                      }`}
                    >
                      TypeScript
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      copyText(composioSnippet, () => {
                        setCopiedSdk(true);
                        setTimeout(() => setCopiedSdk(false), 1500);
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                  >
                    {copiedSdk ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedSdk ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              <pre
                data-testid="composio-snippet-code"
                className="overflow-x-auto rounded-lg bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100"
              >
                {composioSnippet}
              </pre>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-500">
                  Dry-run validates payload shape locally without external credentials.
                </p>
                <button
                  type="button"
                  onClick={handleDryRunAction}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  Dry-Run Action
                </button>
              </div>

              {dryRunOutput && (
                <pre
                  data-testid="composio-dryrun-output"
                  className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-800"
                >
                  {dryRunOutput}
                </pre>
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: Git Tricks */}
      {activeTab === "git" && (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={gitQuery}
                onChange={(e) => setGitQuery(e.target.value)}
                placeholder="Search Git tricks (e.g. reflog, worktree, fixup)..."
                aria-label="Search Git tricks"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-slate-900"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {GIT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGitCategory(cat)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                    gitCategory === cat
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredTricks.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No Git tricks match "{gitQuery}". Try clearing the search filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredTricks.map((trick) => {
                const copied = copiedTrickId === trick.id;
                return (
                  <article
                    key={trick.id}
                    data-testid="git-trick-card"
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                  >
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        {trick.category}
                      </p>
                      <h2 className="mt-1 text-sm font-semibold text-slate-900">
                        {trick.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {trick.whenToUse}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                      <code className="overflow-x-auto font-mono text-xs text-slate-900 whitespace-nowrap">
                        {trick.command}
                      </code>
                      <button
                        type="button"
                        aria-label={`Copy ${trick.title}`}
                        onClick={() =>
                          copyText(trick.command, () => {
                            setCopiedTrickId(trick.id);
                            setTimeout(() => setCopiedTrickId(null), 1500);
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
                      >
                        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
