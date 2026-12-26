import React, { useMemo, useState } from "react";
import { Check, Copy, Send } from "lucide-react";
import {
  GIT_MASTERY_WORKFLOWS,
  LOCAL_LLM_MODELS,
  QUANTIZATION_LEVELS,
} from "../../lib/catalogs";
import { estimateModelMemoryGb, estimateTokensPerSec } from "../../lib/workbench";
import type { HardwareTarget, QuantizationLevel } from "../../lib/types";

export function LocalLlmTool() {
  const [modelId, setModelId] = useState(LOCAL_LLM_MODELS[2].id);
  const [quantId, setQuantId] = useState<QuantizationLevel["id"]>("Q4_K_M");
  const [hardware, setHardware] = useState<HardwareTarget>("apple-silicon");
  const [contextK, setContextK] = useState(8);
  const [promptInput, setPromptInput] = useState("Explain quantized GGUF inference in two sentences.");
  const [simResponse, setSimResponse] = useState<string | null>(null);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const selectedModel =
    LOCAL_LLM_MODELS.find((m) => m.id === modelId) || LOCAL_LLM_MODELS[0];
  const selectedQuant =
    QUANTIZATION_LEVELS.find((q) => q.id === quantId) || QUANTIZATION_LEVELS[0];

  const estRamGb = useMemo(
    () => estimateModelMemoryGb(selectedModel.paramsB, selectedQuant.bitsPerWeight, contextK),
    [selectedModel, selectedQuant, contextK]
  );
  const estTokPerSec = useMemo(
    () => estimateTokensPerSec(selectedModel.paramsB, selectedQuant.bitsPerWeight, hardware),
    [selectedModel, selectedQuant, hardware]
  );

  const cliCommand = `./build/bin/local-llm run ./models/${selectedModel.fileSlug.replace(
    "Q4_K_M",
    selectedQuant.id
  )} --ctx-size ${contextK * 1024} ${
    hardware === "cpu-only" ? "--n-gpu-layers 0" : "--n-gpu-layers 99"
  }`;

  const serverCommand = `./build/bin/local-llm serve ./models/${selectedModel.fileSlug.replace(
    "Q4_K_M",
    selectedQuant.id
  )} --host 127.0.0.1 --port 11434`;

  async function copyText(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedCmd(id);
      setTimeout(() => setCopiedCmd(null), 1500);
    } catch {
      // Clipboard blocked
    }
  }

  function runPreviewRequest(e: React.FormEvent) {
    e.preventDefault();
    setSimResponse(
      JSON.stringify(
        {
          id: "chatcmpl-local-01",
          model: `${selectedModel.name} (${selectedQuant.id})`,
          choices: [
            {
              index: 0,
              message: {
                role: "assistant",
                content: `GGUF packs model weights into compact ${selectedQuant.id} blocks (~${estRamGb} GB RAM) so ${selectedModel.name} runs locally at roughly ${estTokPerSec} tok/s on ${hardware.replace("-", " ")}.`,
              },
              finish_reason: "stop",
            },
          ],
          usage: { estimated_ram_gb: estRamGb, tokens_per_second: estTokPerSec },
        },
        null,
        2
      )
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Local AI Inference Engine (CLI + HTTP Server)
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Configure GGUF quantized models, check hardware memory budgets for Apple Silicon, NVIDIA GPUs, or CPU-only hosts, and test the OpenAI-compatible local server.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <h2 className="text-sm font-semibold text-slate-900">Hardware &amp; Model Configurator</h2>

          <div className="space-y-4">
            <div>
              <label htmlFor="llm-model" className="block text-xs font-medium text-slate-700">
                GGUF Model
              </label>
              <select
                id="llm-model"
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
              >
                {LOCAL_LLM_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.paramsB}B · {m.contextWindow} ctx)
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500">{selectedModel.description}</p>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700">Quantization</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {QUANTIZATION_LEVELS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setQuantId(q.id)}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-mono transition-colors ${
                      quantId === q.id
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {q.id}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-slate-500">{selectedQuant.qualityNote}</p>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700">Hardware Backend</span>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "apple-silicon", label: "Apple Silicon" },
                    { id: "nvidia-gpu", label: "NVIDIA CUDA" },
                    { id: "cpu-only", label: "CPU Fallback" },
                  ] as const
                ).map((hw) => (
                  <button
                    key={hw.id}
                    type="button"
                    onClick={() => setHardware(hw.id)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      hardware === hw.id
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {hw.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-600">
                <label htmlFor="ctx-slider">Context window</label>
                <span className="font-mono tabular-nums">{contextK}k tokens</span>
              </div>
              <input
                id="ctx-slider"
                type="range"
                min="2"
                max="32"
                step="2"
                value={contextK}
                onChange={(e) => setContextK(Number(e.target.value))}
                className="mt-1 w-full accent-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
            <div>
              <p className="text-xs text-slate-500">Estimated Memory</p>
              <p className="mt-0.5 text-xl font-semibold text-slate-900 tabular-nums">
                {estRamGb} GB
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Estimated Speed</p>
              <p className="mt-0.5 text-xl font-semibold text-slate-900 tabular-nums">
                ~{estTokPerSec} tok/s
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Build From Source &amp; Run</h2>
            <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs font-mono text-slate-100">
{`git clone https://github.com/ggml-org/llama.cpp
cmake -B build ${hardware === "nvidia-gpu" ? "-DGGML_CUDA=ON" : hardware === "apple-silicon" ? "-DGGML_METAL=ON" : ""}
cmake --build build --config Release -j`}
            </pre>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-medium text-slate-700">Interactive CLI</span>
              <button
                type="button"
                onClick={() => copyText("cli", cliCommand)}
                className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
              >
                {copiedCmd === "cli" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                Copy
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-slate-100 p-2.5 text-xs font-mono text-slate-800">
              {cliCommand}
            </pre>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-medium text-slate-700">Local HTTP API Server</span>
              <button
                type="button"
                onClick={() => copyText("srv", serverCommand)}
                className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
              >
                {copiedCmd === "srv" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                Copy
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-slate-100 p-2.5 text-xs font-mono text-slate-800">
              {serverCommand}
            </pre>
          </div>

          <form
            onSubmit={runPreviewRequest}
            className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
          >
            <h2 className="text-sm font-semibold text-slate-900">
              Test /v1/chat/completions Payload
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                aria-label="Test prompt for local LLM endpoint"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                Preview
              </button>
            </div>
            {simResponse && (
              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs font-mono text-slate-100">
                {simResponse}
              </pre>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

const CHANNELS = [
  {
    id: "whatsapp",
    name: "WhatsApp",
    step: "Scan the terminal QR code with Linked Devices to pair your local bridge.",
    command: "clawbot channels connect whatsapp --local-session",
  },
  {
    id: "discord",
    name: "Discord",
    step: "Paste your bot token into ~/.clawbot/config.json and invite to your private server.",
    command: "clawbot channels connect discord --intents messages,dm",
  },
  {
    id: "telegram",
    name: "Telegram",
    step: "Create a token via @BotFather and lock allowed user IDs to your personal handle.",
    command: "clawbot channels connect telegram --allow-user @you",
  },
  {
    id: "slack",
    name: "Slack",
    step: "Enable Socket Mode so Slack events stay outbound-only with no public webhook.",
    command: "clawbot channels connect slack --socket-mode",
  },
  {
    id: "voice",
    name: "iOS / Android Voice",
    step: "Connect your phone over WireGuard/Tailscale for push-to-talk Whisper + TTS.",
    command: "clawbot voice pair --whisper tiny.en --tts piper",
  },
] as const;

export function ClawBotTool() {
  const [selectedChannel, setSelectedChannel] = useState<(typeof CHANNELS)[number]["id"]>(
    "whatsapp"
  );
  const [connected, setConnected] = useState<string[]>(["whatsapp", "voice"]);
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    {
      role: "assistant",
      text: "Clack clack! I'm ClawBot, running locally on your machine with zero cloud logs. Ask me to summarize notes, check channels, or test a voice command.",
    },
  ]);
  const [draft, setDraft] = useState("");

  const activeChannel = CHANNELS.find((c) => c.id === selectedChannel) || CHANNELS[0];

  function toggleChannelConnected(id: string) {
    setConnected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    const reply = clean.toLowerCase().includes("voice")
      ? "Clack! Voice bridge uses local Whisper transcription on-device before routing to your chosen channel."
      : `Snapped it: "${clean}". Queued locally across ${connected.length} active bridge(s): ${connected.join(", ")}.`;
    setMessages((prev) => [...prev, { role: "user", text: clean }, { role: "assistant", text: reply }]);
    setDraft("");
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          ClawBot — Private Local Personal AI Assistant
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Always-on, local-first assistant with a quirky lobster personality, guided channel onboarding for WhatsApp, Discord, Telegram, and Slack, plus mobile voice pairing.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Guided Terminal Setup</h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {connected.length}/{CHANNELS.length} paired
            </span>
          </div>

          <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs font-mono text-slate-100">
{`npm install -g clawbot-local
clawbot onboard --private --channels whatsapp,discord,telegram,slack`}
          </pre>

          <div className="flex flex-wrap gap-1.5">
            {CHANNELS.map((ch) => {
              const isSelected = ch.id === selectedChannel;
              const isPaired = connected.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChannel(ch.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    isSelected
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {ch.name} {isPaired ? "· Paired" : ""}
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">{activeChannel.name} Bridge</h3>
              <button
                type="button"
                onClick={() => toggleChannelConnected(activeChannel.id)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100"
              >
                {connected.includes(activeChannel.id) ? "Mark Disconnected" : "Mark Paired"}
              </button>
            </div>
            <p className="text-xs text-slate-600">{activeChannel.step}</p>
            <pre className="overflow-x-auto rounded-md bg-white p-2.5 text-xs font-mono text-slate-800 border border-slate-200">
              {activeChannel.command}
            </pre>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Lobster Persona Chat Sandbox
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Preview how ClawBot responds across your local bridges.
            </p>
            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg px-3.5 py-2.5 text-sm ${
                    msg.role === "user"
                      ? "ml-8 bg-slate-900 text-white"
                      : "mr-8 border border-slate-200 bg-slate-50 text-slate-800"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSend} className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Message ClawBot..."
              aria-label="Message ClawBot"
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
            />
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function GitMasteryTool() {
  const [group, setGroup] = useState<string>("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const groups = [
    "All",
    "Safe Undo & Recovery",
    "Worktrees & Parallel",
    "Clean History",
    "Regression & Config",
  ];

  const items =
    group === "All"
      ? GIT_MASTERY_WORKFLOWS
      : GIT_MASTERY_WORKFLOWS.filter((w) => w.group === group);

  async function copyCmd(id: string, cmd: string) {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1400);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Git Mastery &amp; Safe Recovery Workflows
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Safe undo commands, reflog recovery, parallel worktrees, autosquash rebasing, and automated bisect regression hunting.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
              group === g
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:text-slate-900"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 space-y-3"
          >
            <div>
              <p className="text-xs text-slate-500">{item.group}</p>
              <h2 className="mt-1 text-base font-semibold text-slate-900">{item.title}</h2>
              <p className="mt-1.5 text-sm text-slate-600">{item.summary}</p>
              {item.caution && (
                <p className="mt-2 text-xs font-medium text-amber-700">
                  Safety rule: {item.caution}
                </p>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-950 px-3 py-2 text-xs font-mono text-slate-100">
              <code className="overflow-x-auto whitespace-nowrap">{item.command}</code>
              <button
                type="button"
                onClick={() => copyCmd(item.id, item.command)}
                aria-label={`Copy ${item.title}`}
                className="rounded p-1 text-slate-300 hover:bg-slate-800 hover:text-white shrink-0"
              >
                {copiedId === item.id ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function UiLibraryTool() {
  const [title, setTitle] = useState("Release Checklist");
  const [count, setCount] = useState(2);
  const [target, setTarget] = useState<"web-dom" | "node-ssr" | "native-ios-android">("web-dom");

  const jsxSnippet = `function TaskCounter({ title, initialCount }) {
  const [count, setCount] = useState(initialCount);
  return (
    <Panel>
      <Heading>{title}</Heading>
      <Text>Remaining: {count}</Text>
      <Button onPress={() => setCount(c => Math.max(0, c - 1))}>
        Complete One
      </Button>
    </Panel>
  );
}`;

  const renderedOutput =
    target === "node-ssr"
      ? `<section data-ssr="true">\n  <h2>${title}</h2>\n  <p>Remaining: ${count}</p>\n  <button type="button">Complete One</button>\n</section>`
      : target === "native-ios-android"
      ? `NativeHostTree {\n  ViewGroup(Panel) {\n    TextView("${title}")\n    TextView("Remaining: ${count}")\n    NativeButton("Complete One")\n  }\n}`
      : JSON.stringify(
          {
            type: "Panel",
            children: [
              { type: "Heading", props: { children: title } },
              { type: "Text", props: { children: `Remaining: ${count}` } },
              { type: "Button", props: { label: "Complete One", disabled: count === 0 } },
            ],
          },
          null,
          2
        );

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Declarative JSX UI Library Explorer
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Explore component composition, encapsulated state, JSX virtual trees, Node server-side rendering, and native mobile host bridges.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <h2 className="text-sm font-semibold text-slate-900">Component Source (JSX)</h2>
          <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs font-mono leading-relaxed text-slate-100">
            <code>{jsxSnippet}</code>
          </pre>
          <div className="space-y-3 border-t border-slate-100 pt-3">
            <h3 className="text-xs font-semibold text-slate-900">Live Props &amp; State</h3>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                aria-label="Component title prop"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 outline-none focus:border-slate-900"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCount((c) => Math.max(0, c - 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  -1
                </button>
                <span className="w-8 text-center font-mono text-sm tabular-nums">{count}</span>
                <button
                  type="button"
                  onClick={() => setCount((c) => c + 1)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  +1
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Reconciler Target Output</h2>
            <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: "web-dom", label: "Web Tree" },
                  { id: "node-ssr", label: "Node SSR" },
                  { id: "native-ios-android", label: "Native Host" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTarget(t.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                    target === t.id ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs font-mono leading-relaxed text-slate-100">
            <code>{renderedOutput}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
