import test from "node:test";
import assert from "node:assert/strict";
import {
  computeNextTokenProbs,
  detokenizeCharLevel,
  estimateModelMemoryGb,
  estimateTokensPerSec,
  filterHeadlessBrowsers,
  filterPublicApis,
  filterTools,
  tokenizeCharLevel,
  validateNewTool,
} from "./workbench";
import { DEFAULT_TOOLS, HEADLESS_BROWSERS, PUBLIC_APIS } from "./catalogs";

test("filterTools filters by section, pinned status, and search query", () => {
  const directories = filterTools(DEFAULT_TOOLS, { section: "Directories" });
  assert.equal(directories.length, 2);

  const pinned = filterTools(DEFAULT_TOOLS, { pinnedOnly: true });
  assert.ok(pinned.every((t) => t.pinned));
  assert.equal(pinned.length, 3);

  const byQuery = filterTools(DEFAULT_TOOLS, { query: "tiny gpt" });
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].id, "builtin-learning-repo");
});

test("validateNewTool rejects empty/invalid inputs and accepts valid tool entries", () => {
  const badUrl = validateNewTool({
    name: "Local Docs",
    section: "Custom",
    description: "Offline developer reference",
    url: "not-a-url",
  });
  assert.equal(badUrl.ok, false);

  const shortName = validateNewTool({
    name: "A",
    section: "Custom",
    description: "Valid description",
    url: "https://example.com",
  });
  assert.equal(shortName.ok, false);

  const valid = validateNewTool({
    name: "  DevDocs  ",
    section: "Custom",
    description: "Fast API documentation browser",
    url: "https://devdocs.io",
    runtime: "Web App",
    pinned: true,
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.name, "DevDocs");
    assert.equal(valid.data.pinned, true);
    assert.equal(valid.data.kind, "external");
  }
});

test("filterHeadlessBrowsers filters by category, language, and search term", () => {
  const pythonTools = filterHeadlessBrowsers(HEADLESS_BROWSERS, { language: "Python" });
  assert.ok(pythonTools.some((t) => t.id === "playwright"));
  assert.ok(pythonTools.some((t) => t.id === "browser-use"));
  assert.ok(!pythonTools.some((t) => t.id === "chromedp"));

  const multiDrivers = filterHeadlessBrowsers(HEADLESS_BROWSERS, {
    category: "Multi-Drivers",
    query: "playwright",
  });
  assert.equal(multiDrivers.length, 1);
  assert.equal(multiDrivers[0].license, "Apache-2.0");
});

test("filterPublicApis filters by category, auth mode, and tags", () => {
  const noAuth = filterPublicApis(PUBLIC_APIS, { auth: "None" });
  assert.ok(noAuth.length >= 6);
  assert.ok(noAuth.every((a) => a.auth === "None"));

  const aiResults = filterPublicApis(PUBLIC_APIS, { category: "AI", query: "gguf" });
  assert.equal(aiResults.length, 1);
  assert.equal(aiResults[0].id, "api-ollama");
});

test("local LLM memory and speed estimators scale monotonically with quantization and hardware", () => {
  const q4Mem = estimateModelMemoryGb(8, 4.85, 8);
  const fp16Mem = estimateModelMemoryGb(8, 16, 8);
  assert.ok(q4Mem < fp16Mem);
  assert.ok(q4Mem > 4 && q4Mem < 8);

  const gpuSpeed = estimateTokensPerSec(8, 4.85, "nvidia-gpu");
  const appleSpeed = estimateTokensPerSec(8, 4.85, "apple-silicon");
  const cpuSpeed = estimateTokensPerSec(8, 4.85, "cpu-only");
  assert.ok(gpuSpeed > appleSpeed && appleSpeed > cpuSpeed);
});

test("Tiny GPT char tokenizer round-trips text and softmax probabilities sum to ~1", () => {
  const sample = "hello world";
  const { vocab, ids } = tokenizeCharLevel(sample);
  assert.equal(detokenizeCharLevel(ids, vocab), sample);

  const probs = computeNextTokenProbs(
    [
      { token: " world", logit: 4.2 },
      { token: " there", logit: 2.5 },
      { token: "!", logit: 1.1 },
      { token: "?", logit: -0.5 },
    ],
    0.8,
    3
  );
  assert.equal(probs.length, 3);
  const sum = probs.reduce((acc, p) => acc + p.probability, 0);
  assert.ok(Math.abs(sum - 1) < 0.01);
  assert.ok(probs[0].probability > probs[1].probability);
});
