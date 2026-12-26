import React, { useEffect, useMemo, useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import { LEARNING_PROJECTS, TINY_GPT_PYTHON_FILES } from "../../lib/catalogs";
import {
  computeNextTokenProbs,
  detokenizeCharLevel,
  tokenizeCharLevel,
} from "../../lib/workbench";
import type { BuildNote, LearningProject } from "../../lib/types";

const BASE_CANDIDATES = [
  { token: " world", logit: 4.1 },
  { token: " from", logit: 3.4 },
  { token: " model", logit: 2.8 },
  { token: " tokens", logit: 2.1 },
  { token: " loop", logit: 1.5 },
  { token: "!", logit: 0.9 },
];

export function LearningRepoTool() {
  const [activeTab, setActiveTab] = useState<"readme" | "tiny-gpt" | "categories" | "notes">(
    "tiny-gpt"
  );
  const [selectedCategory, setSelectedCategory] = useState<LearningProject["category"] | "All">(
    "All"
  );
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  // Interactive Tiny GPT Tokenizer + Sampling state
  const [sampleText, setSampleText] = useState("hello tiny gpt");
  const [temperature, setTemperature] = useState(0.8);
  const [topK, setTopK] = useState(4);

  // Persistent Session Build Notes
  const [notes, setNotes] = useState<BuildNote[]>([]);
  const [notesLoading, setNotesLoading] = useState(true);
  const [noteProject, setNoteProject] = useState("Tiny GPT in Python");
  const [noteSummary, setNoteSummary] = useState("");
  const [noteNextStep, setNoteNextStep] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [noteSaving, setNoteSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/notes")
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data.notes)) {
          setNotes(data.notes);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setNotesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const tokenized = useMemo(() => tokenizeCharLevel(sampleText), [sampleText]);
  const roundTrip = useMemo(
    () => detokenizeCharLevel(tokenized.ids, tokenized.vocab),
    [tokenized]
  );
  const nextProbs = useMemo(
    () => computeNextTokenProbs(BASE_CANDIDATES, temperature, topK),
    [temperature, topK]
  );

  const visibleProjects = useMemo(
    () =>
      selectedCategory === "All"
        ? LEARNING_PROJECTS
        : LEARNING_PROJECTS.filter((p) => p.category === selectedCategory),
    [selectedCategory]
  );

  async function copyCode(name: string, code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedFile(name);
      setTimeout(() => setCopiedFile(null), 1500);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    setNoteError(null);
    if (noteSummary.trim().length < 4) {
      setNoteError("Write a short summary (at least 4 characters) of what you built.");
      return;
    }
    setNoteSaving(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project: noteProject,
          summary: noteSummary,
          nextStep: noteNextStep,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNoteError(data.error || "Could not save build note.");
      } else if (data.note) {
        setNotes((prev) => [data.note, ...prev]);
        setNoteSummary("");
        setNoteNextStep("");
      }
    } catch {
      setNoteError("Network error while saving note.");
    } finally {
      setNoteSaving(false);
    }
  }

  async function handleDeleteNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    await fetch(`/api/notes/${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => {});
  }

  const activeFile = TINY_GPT_PYTHON_FILES[activeFileIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-mono text-slate-500">build-from-scratch / tiny-gpt</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Build From Scratch — Iterative Learning Repo
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-slate-600">
            Recreate core systems from first principles in short, runnable sessions with quick checks and build notes.
          </p>
        </div>

        <div
          className="flex shrink-0 overflow-x-auto gap-1 rounded-lg bg-slate-100 p-1"
          role="tablist"
          aria-label="Repository views"
        >
          {(
            [
              { id: "tiny-gpt", label: "Tiny GPT Python" },
              { id: "categories", label: "Project Tracks" },
              { id: "notes", label: `Build Notes (${notes.length})` },
              { id: "readme", label: "README.md" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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

      {activeTab === "tiny-gpt" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <div className="flex flex-wrap gap-1">
                  {TINY_GPT_PYTHON_FILES.map((file, idx) => (
                    <button
                      key={file.filename}
                      type="button"
                      onClick={() => setActiveFileIdx(idx)}
                      className={`rounded-md px-2.5 py-1 text-xs font-mono transition-colors whitespace-nowrap shrink-0 ${
                        activeFileIdx === idx
                          ? "bg-slate-900 text-white"
                          : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                      }`}
                    >
                      {file.filename}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => copyCode(activeFile.filename, activeFile.code)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  {copiedFile === activeFile.filename ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto bg-slate-950 p-4 text-xs leading-relaxed text-slate-100">
                <code>{activeFile.code}</code>
              </pre>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900">Quick Checks</h2>
              <p className="mt-1 text-xs text-slate-500">
                Run these assertions locally after each 20-minute coding sprint:
              </p>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs font-mono text-slate-800">
{`python3 01_tokenizer.py
python3 -c "import torch; from 02_transformer import CausalSelfAttention; m = CausalSelfAttention(32, 4, 16); print(m(torch.randn(1, 8, 32)).shape)"`}
              </pre>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Interactive Tokenizer Check
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Type text to inspect character vocabulary IDs and round-trip decoding.
                </p>
              </div>

              <div>
                <label htmlFor="tinygpt-input" className="sr-only">
                  Sample text to tokenize
                </label>
                <input
                  id="tinygpt-input"
                  type="text"
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono text-slate-900 outline-none focus:border-slate-900"
                />
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Vocab size</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {tokenized.vocab.length}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Token IDs:</span>
                  <p className="mt-1 break-all rounded-md bg-slate-50 p-2 font-mono text-slate-800 tabular-nums">
                    [{tokenized.ids.join(", ")}]
                  </p>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Decode round-trip</span>
                  <span className="font-mono text-emerald-700">
                    {roundTrip === sampleText ? "Exact match" : "Mismatch"}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Next-Token Sampling Simulator
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Adjust temperature and top-k cutoff for prompt{" "}
                  <code className="font-mono text-slate-800">"hello"</code>.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-slate-600">
                    <label htmlFor="temp-slider">Temperature</label>
                    <span className="font-mono tabular-nums">{temperature.toFixed(1)}</span>
                  </div>
                  <input
                    id="temp-slider"
                    type="range"
                    min="0.2"
                    max="1.8"
                    step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                    className="mt-1 w-full accent-slate-900"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-600">
                    <label htmlFor="topk-slider">Top-K candidates</label>
                    <span className="font-mono tabular-nums">{topK}</span>
                  </div>
                  <input
                    id="topk-slider"
                    type="range"
                    min="1"
                    max="6"
                    step="1"
                    value={topK}
                    onChange={(e) => setTopK(Number(e.target.value))}
                    className="mt-1 w-full accent-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                {nextProbs.map((cand) => (
                  <div key={cand.token} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-800">"{cand.token}"</span>
                      <span className="text-slate-500 tabular-nums">
                        {(cand.probability * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full bg-slate-900 transition-all duration-150"
                        style={{ width: `${Math.round(cand.probability * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "categories" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(["All", "AI & LLMs", "Databases", "Shells", "Games", "Web Tools"] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleProjects.map((proj) => (
              <article
                key={proj.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div>
                  <p className="text-xs text-slate-500">
                    {proj.category} · {proj.language}
                  </p>
                  <h2 className="mt-1 text-base font-semibold text-slate-900">{proj.title}</h2>
                </div>
                <p className="text-sm text-slate-600">{proj.summary}</p>
                <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600">
                  {proj.milestones.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
                <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs font-mono text-slate-700">
                  Check: {proj.checkCommand}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {activeTab === "notes" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddNote}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5"
          >
            <h2 className="text-base font-semibold text-slate-900">Log Session Build Note</h2>
            <p className="text-xs text-slate-500">
              Record what worked and your next concrete check before closing your editor.
            </p>
            {noteError && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {noteError}
              </p>
            )}
            <div>
              <label htmlFor="note-project" className="block text-xs font-medium text-slate-700">
                Project
              </label>
              <select
                id="note-project"
                value={noteProject}
                onChange={(e) => setNoteProject(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
              >
                {LEARNING_PROJECTS.map((p) => (
                  <option key={p.id} value={p.title}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="note-summary" className="block text-xs font-medium text-slate-700">
                What did you build?
              </label>
              <textarea
                id="note-summary"
                rows={3}
                value={noteSummary}
                onChange={(e) => setNoteSummary(e.target.value)}
                placeholder="e.g. Implemented causal mask and verified shape (1, 8, 32)"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
              />
            </div>
            <div>
              <label htmlFor="note-next" className="block text-xs font-medium text-slate-700">
                Next session step
              </label>
              <input
                id="note-next"
                type="text"
                value={noteNextStep}
                onChange={(e) => setNoteNextStep(e.target.value)}
                placeholder="e.g. Train 200 steps on tiny-shakespeare"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
              />
            </div>
            <button
              type="submit"
              disabled={noteSaving}
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {noteSaving ? "Saving..." : "Save Build Note"}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="text-base font-semibold text-slate-900">Recent Session Notes</h2>
            {notesLoading ? (
              <p className="text-sm text-slate-500">Loading build notes...</p>
            ) : notes.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                No session notes yet. Log your first milestone on the left.
              </div>
            ) : (
              notes.map((note) => (
                <article
                  key={note.id}
                  data-testid="build-note-card"
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        {note.project} · {new Date(note.createdAt).toLocaleDateString()}
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-900">{note.summary}</p>
                      <p className="mt-1.5 text-xs text-slate-600">
                        Next: {note.nextStep}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(note.id)}
                      aria-label={`Delete build note for ${note.project}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "readme" && (
        <article className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Build From Scratch — Vibe Coding Workflow
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Every track in this repository breaks a complex technology—a database, POSIX shell, 2D game engine, HTTP server, or Transformer LLM—into three small, testable checkpoints you can finish in under an hour.
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-900">01. Pick a tiny slice</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Start with the smallest runnable loop (like a 15-line char tokenizer) instead of scaffolding an entire framework.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-900">02. Run a quick check</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Verify shapes, round-trips, or socket responses immediately with a single command before adding the next layer.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-900">03. Leave a build note</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Write one sentence on what passed and the next step so tomorrow's session starts with zero friction.
              </p>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-sm font-semibold text-slate-900">Contributing a Tutorial</h3>
            <p className="mt-1 text-sm text-slate-600">
              Add a folder under <code className="font-mono">tracks/&lt;topic&gt;/</code> with a plain-English{" "}
              <code className="font-mono">README.md</code>, a single-file starter script, and one deterministic check command.
            </p>
          </div>
        </article>
      )}
    </div>
  );
}
