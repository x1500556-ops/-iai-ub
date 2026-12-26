import type {
  ApiCategory,
  ApiDirectoryEntry,
  GitWorkflowItem,
  HeadlessBrowserTool,
  HeadlessCategory,
  LearningProject,
  LocalModelSpec,
  QuantizationLevel,
  ToolEntry,
  ToolSection,
} from "./types";

export const TOOL_SECTIONS: ToolSection[] = [
  "Directories",
  "AI & Agents",
  "Dev Tools",
  "UI Previews",
  "Custom",
];

export const DEFAULT_TOOLS: ToolEntry[] = [
  {
    id: "builtin-headless-browsers",
    name: "Headless Browsers & Automation",
    section: "Directories",
    description: "Curated reference of browser engines, multi-drivers, CDP drivers, and scraping tools.",
    kind: "builtin",
    moduleId: "headless-browsers",
    runtime: "Reference Catalog",
    pinned: true,
    createdAt: "2026-01-10T09:00:00.000Z",
  },
  {
    id: "builtin-api-directory",
    name: "Public APIs Directory",
    section: "Directories",
    description: "Searchable directory of APIs across AI, automation, ecommerce, travel, SEO, and jobs.",
    kind: "builtin",
    moduleId: "api-directory",
    runtime: "Reference Catalog",
    pinned: true,
    createdAt: "2026-01-10T09:05:00.000Z",
  },
  {
    id: "builtin-learning-repo",
    name: "Build From Scratch & Tiny GPT",
    section: "Dev Tools",
    description: "Vibe-coding learning repo with databases, shells, games, and a Python Tiny GPT starter.",
    kind: "builtin",
    moduleId: "learning-repo",
    runtime: "Python · Guide",
    pinned: true,
    createdAt: "2026-01-10T09:10:00.000Z",
  },
  {
    id: "builtin-local-llm",
    name: "Local LLM Inference Engine",
    section: "AI & Agents",
    description: "GGUF model sizer, CLI runner, and OpenAI-compatible local server configurator.",
    kind: "builtin",
    moduleId: "local-llm",
    runtime: "CLI + HTTP Server",
    pinned: false,
    createdAt: "2026-01-10T09:15:00.000Z",
  },
  {
    id: "builtin-clawbot",
    name: "ClawBot Personal Assistant",
    section: "AI & Agents",
    description: "Local-first assistant with guided WhatsApp, Discord, Telegram, Slack, and voice setup.",
    kind: "builtin",
    moduleId: "clawbot",
    runtime: "Local Agent",
    pinned: false,
    createdAt: "2026-01-10T09:20:00.000Z",
  },
  {
    id: "builtin-git-mastery",
    name: "Git Mastery Workflows",
    section: "Dev Tools",
    description: "Safe undo, worktrees, autosquash rebasing, bisect debugging, and recommended config.",
    kind: "builtin",
    moduleId: "git-mastery",
    runtime: "CLI Reference",
    pinned: false,
    createdAt: "2026-01-10T09:25:00.000Z",
  },
  {
    id: "builtin-ui-library",
    name: "Declarative JSX UI Engine",
    section: "Dev Tools",
    description: "Component architecture, state-driven rendering, Node SSR, and native target explorer.",
    kind: "builtin",
    moduleId: "ui-library",
    runtime: "JS Library",
    pinned: false,
    createdAt: "2026-01-10T09:30:00.000Z",
  },
  {
    id: "builtin-company-ai",
    name: "CompanyAI Landing",
    section: "UI Previews",
    description: "Dark monochrome editorial concept for How.com, Email.com, and Face.com shared memory.",
    kind: "builtin",
    moduleId: "company-ai",
    runtime: "Editorial UI",
    pinned: false,
    createdAt: "2026-01-10T09:35:00.000Z",
  },
  {
    id: "builtin-streamfeed",
    name: "StreamFeed Desktop Home",
    section: "UI Previews",
    description: "Clean bright-white utility video homepage with left navigation rail and media feed.",
    kind: "builtin",
    moduleId: "streamfeed",
    runtime: "Desktop UI",
    pinned: false,
    createdAt: "2026-01-10T09:40:00.000Z",
  },
];

export const HEADLESS_CATEGORIES: HeadlessCategory[] = [
  "Browser Engines",
  "Multi-Drivers",
  "Chromium Drivers",
  "PhantomJS & Lightweight Drivers",
  "Scraping & Agentic Tools",
];

export const HEADLESS_BROWSERS: HeadlessBrowserTool[] = [
  {
    id: "chromium-headless",
    name: "Chromium Headless",
    category: "Browser Engines",
    description: "Official headless shell mode in Chromium for rendering modern web pages, PDF export, and screenshots without a visible window.",
    languages: ["C++", "CLI"],
    license: "BSD-3-Clause",
    url: "https://developer.chrome.com/docs/chromium/headless",
  },
  {
    id: "firefox-headless",
    name: "Firefox Headless",
    category: "Browser Engines",
    description: "Gecko-based headless runtime supporting WebDriver BiDi and Marionette automation protocols across Linux, macOS, and Windows.",
    languages: ["C++", "Rust", "CLI"],
    license: "MPL-2.0",
    url: "https://firefox-source-docs.mozilla.org/testing/marionette/index.html",
  },
  {
    id: "webkit-headless",
    name: "WebKit Headless",
    category: "Browser Engines",
    description: "Safari's open-source browser engine used in headless CI environments via Playwright WebKit builds and WPE WebKit.",
    languages: ["C++"],
    license: "LGPL / BSD",
    url: "https://webkit.org/",
  },
  {
    id: "lightpanda",
    name: "Lightpanda",
    category: "Browser Engines",
    description: "Lightweight headless browser built in Zig with V8 JavaScript support, designed for fast scraping and AI agents.",
    languages: ["Zig", "CDP"],
    license: "AGPL-3.0",
    url: "https://github.com/lightpanda-io/browser",
  },
  {
    id: "playwright",
    name: "Playwright",
    category: "Multi-Drivers",
    description: "Reliable end-to-end testing and automation across Chromium, Firefox, and WebKit with auto-waiting and trace inspection.",
    languages: ["JavaScript", "TypeScript", "Python", "Java", "C#"],
    license: "Apache-2.0",
    url: "https://playwright.dev/",
  },
  {
    id: "selenium",
    name: "Selenium WebDriver",
    category: "Multi-Drivers",
    description: "W3C WebDriver standard implementation supporting all major browsers and distributed grid test execution.",
    languages: ["Java", "Python", "JavaScript", "C#", "Ruby"],
    license: "Apache-2.0",
    url: "https://www.selenium.dev/",
  },
  {
    id: "webdriverio",
    name: "WebdriverIO",
    category: "Multi-Drivers",
    description: "Next-gen browser and mobile test automation framework supporting both WebDriver BiDi and Chrome DevTools protocols.",
    languages: ["JavaScript", "TypeScript"],
    license: "MIT",
    url: "https://webdriver.io/",
  },
  {
    id: "cypress",
    name: "Cypress",
    category: "Multi-Drivers",
    description: "In-browser test runner with time-travel snapshots, network stubbing, and headless CI support for Chrome, Edge, and Firefox.",
    languages: ["JavaScript", "TypeScript"],
    license: "MIT",
    url: "https://www.cypress.io/",
  },
  {
    id: "puppeteer",
    name: "Puppeteer",
    category: "Chromium Drivers",
    description: "High-level Node.js library from the Chrome team providing direct DevTools Protocol and WebDriver BiDi control.",
    languages: ["JavaScript", "TypeScript"],
    license: "Apache-2.0",
    url: "https://pptr.dev/",
  },
  {
    id: "chromedp",
    name: "chromedp",
    category: "Chromium Drivers",
    description: "Fast, idiomatic Go package to drive Chromium browsers via the Chrome DevTools Protocol without external binary dependencies.",
    languages: ["Go"],
    license: "MIT",
    url: "https://github.com/chromedp/chromedp",
  },
  {
    id: "rod",
    name: "Rod",
    category: "Chromium Drivers",
    description: "High-level Go DevTools driver tailored for web automation, stealth scraping, and concurrent browser pools.",
    languages: ["Go"],
    license: "MIT",
    url: "https://go-rod.github.io/",
  },
  {
    id: "drissionpage",
    name: "DrissionPage",
    category: "Chromium Drivers",
    description: "Python browser automation tool blending CDP browser control with fast HTTP session requests.",
    languages: ["Python"],
    license: "BSD-3-Clause",
    url: "https://github.com/g1879/DrissionPage",
  },
  {
    id: "phantomjs",
    name: "PhantomJS",
    category: "PhantomJS & Lightweight Drivers",
    description: "Historic QtWebKit scriptable headless browser (archived); influential predecessor to modern Headless Chrome and Playwright.",
    languages: ["JavaScript"],
    license: "BSD-3-Clause",
    url: "https://phantomjs.org/",
  },
  {
    id: "casperjs",
    name: "CasperJS",
    category: "PhantomJS & Lightweight Drivers",
    description: "Legacy navigation scripting and testing utility built atop PhantomJS and SlimerJS (archived).",
    languages: ["JavaScript"],
    license: "MIT",
    url: "https://github.com/casperjs/casperjs",
  },
  {
    id: "htmlunit",
    name: "HtmlUnit",
    category: "PhantomJS & Lightweight Drivers",
    description: "GUI-less Java browser simulator modeling HTML documents, forms, and JavaScript execution for fast JVM tests.",
    languages: ["Java"],
    license: "Apache-2.0",
    url: "https://www.htmlunit.org/",
  },
  {
    id: "splash",
    name: "Splash",
    category: "PhantomJS & Lightweight Drivers",
    description: "Lightweight scriptable HTTP rendering service built with QtWebKit and Twisted, popular alongside Scrapy.",
    languages: ["Python", "Lua"],
    license: "BSD-3-Clause",
    url: "https://github.com/scrapinghub/splash",
  },
  {
    id: "crawlee",
    name: "Crawlee",
    category: "Scraping & Agentic Tools",
    description: "Full-featured web scraping and browser automation library supporting Playwright, Puppeteer, and Cheerio.",
    languages: ["JavaScript", "TypeScript", "Python"],
    license: "Apache-2.0",
    url: "https://crawlee.dev/",
  },
  {
    id: "browser-use",
    name: "Browser Use",
    category: "Scraping & Agentic Tools",
    description: "Python framework connecting LLMs with Playwright browser sessions to execute structured multi-step web tasks.",
    languages: ["Python"],
    license: "MIT",
    url: "https://github.com/browser-use/browser-use",
  },
  {
    id: "stagehand",
    name: "Stagehand",
    category: "Scraping & Agentic Tools",
    description: "TypeScript browser automation SDK pairing deterministic Playwright selectors with natural-language act/extract calls.",
    languages: ["TypeScript", "JavaScript"],
    license: "MIT",
    url: "https://github.com/browserbase/stagehand",
  },
];

export const API_CATEGORIES: ApiCategory[] = [
  "AI",
  "Automation",
  "Business",
  "Ecommerce",
  "Developer Tools",
  "Social Media",
  "Travel",
  "Video",
  "News",
  "Real Estate",
  "SEO",
  "Jobs",
];

export const PUBLIC_APIS: ApiDirectoryEntry[] = [
  {
    id: "api-gemini",
    name: "Google Gemini API",
    category: "AI",
    description: "Multimodal text, vision, audio, structured output, and agentic tool-calling models.",
    auth: "API Key",
    https: true,
    tags: ["llm", "vision", "streaming"],
    url: "https://ai.google.dev/",
  },
  {
    id: "api-huggingface",
    name: "Hugging Face Inference",
    category: "AI",
    description: "Run thousands of open-weight text, embedding, and vision models over a unified HTTP endpoint.",
    auth: "API Key",
    https: true,
    tags: ["open-weights", "embeddings", "inference"],
    url: "https://huggingface.co/docs/api-inference",
  },
  {
    id: "api-ollama",
    name: "Ollama Local REST API",
    category: "AI",
    description: "Local OpenAI-compatible and native chat/generate endpoints for quantized GGUF models.",
    auth: "None",
    https: false,
    tags: ["local", "gguf", "offline"],
    url: "https://github.com/ollama/ollama/blob/main/docs/api.md",
  },
  {
    id: "api-n8n",
    name: "n8n Workflow REST API",
    category: "Automation",
    description: "Trigger workflows, inspect executions, and manage webhook credentials programmatically.",
    auth: "API Key",
    https: true,
    tags: ["webhooks", "workflows", "self-hosted"],
    url: "https://docs.n8n.io/api/",
  },
  {
    id: "api-temporal",
    name: "Temporal Cloud API",
    category: "Automation",
    description: "Durable workflow orchestration endpoints for scheduling, retries, and long-running tasks.",
    auth: "OAuth2",
    https: true,
    tags: ["orchestration", "queues", "durable"],
    url: "https://docs.temporal.io/",
  },
  {
    id: "api-make",
    name: "Zapier Webhooks & Triggers",
    category: "Automation",
    description: "Connect SaaS triggers and custom JSON payloads into automated multi-app pipelines.",
    auth: "API Key",
    https: true,
    tags: ["integrations", "json", "webhooks"],
    url: "https://platform.zapier.com/",
  },
  {
    id: "api-stripe",
    name: "Stripe API",
    category: "Business",
    description: "Payments, subscriptions, invoicing, payouts, and webhook verification for SaaS and retail.",
    auth: "API Key",
    https: true,
    tags: ["payments", "billing", "invoices"],
    url: "https://docs.stripe.com/api",
  },
  {
    id: "api-quickbooks",
    name: "QuickBooks Online API",
    category: "Business",
    description: "Sync ledgers, expenses, customer invoices, and tax reports across small-business accounts.",
    auth: "OAuth2",
    https: true,
    tags: ["accounting", "ledgers", "tax"],
    url: "https://developer.intuit.com/",
  },
  {
    id: "api-shopify",
    name: "Shopify Storefront & Admin API",
    category: "Ecommerce",
    description: "GraphQL and REST endpoints for product catalogs, carts, checkouts, and inventory fulfillment.",
    auth: "OAuth2",
    https: true,
    tags: ["storefront", "checkout", "graphql"],
    url: "https://shopify.dev/docs/api",
  },
  {
    id: "api-fakestore",
    name: "Fake Store API",
    category: "Ecommerce",
    description: "Zero-auth mock REST API with products, categories, carts, and user fixtures for prototyping.",
    auth: "None",
    https: true,
    tags: ["prototype", "catalog", "free"],
    url: "https://fakestoreapi.com/",
  },
  {
    id: "api-github",
    name: "GitHub REST & GraphQL API",
    category: "Developer Tools",
    description: "Query repositories, issues, pull requests, releases, and GitHub Actions workflows.",
    auth: "OAuth2",
    https: true,
    tags: ["git", "ci", "repositories"],
    url: "https://docs.github.com/rest",
  },
  {
    id: "api-ipify",
    name: "ipify Public IP API",
    category: "Developer Tools",
    description: "Simple, fast zero-auth endpoint returning the caller's public IPv4 or IPv6 address.",
    auth: "None",
    https: true,
    tags: ["network", "diagnostics", "free"],
    url: "https://www.ipify.org/",
  },
  {
    id: "api-discord",
    name: "Discord Bot & Webhook API",
    category: "Social Media",
    description: "Send messages, slash commands, embeds, and voice gateway events to Discord servers.",
    auth: "OAuth2",
    https: true,
    tags: ["bots", "chat", "webhooks"],
    url: "https://discord.com/developers/docs",
  },
  {
    id: "api-bluesky",
    name: "Bluesky AT Protocol API",
    category: "Social Media",
    description: "Open decentralized social graph, feeds, posts, and identity resolution endpoints.",
    auth: "OAuth2",
    https: true,
    tags: ["atproto", "feeds", "social"],
    url: "https://docs.bsky.app/",
  },
  {
    id: "api-amadeus",
    name: "Amadeus Travel API",
    category: "Travel",
    description: "Flight search, airport schedules, hotel offers, and destination insights for travel apps.",
    auth: "OAuth2",
    https: true,
    tags: ["flights", "hotels", "booking"],
    url: "https://developers.amadeus.com/",
  },
  {
    id: "api-openmeteo",
    name: "Open-Meteo Weather API",
    category: "Travel",
    description: "Free high-resolution forecasts, marine weather, and historical climate data with no API key.",
    auth: "None",
    https: true,
    tags: ["weather", "forecast", "free"],
    url: "https://open-meteo.com/",
  },
  {
    id: "api-mux",
    name: "Mux Video API",
    category: "Video",
    description: "Video ingest, adaptive HLS streaming, thumbnails, and real-time playback analytics.",
    auth: "API Key",
    https: true,
    tags: ["hls", "streaming", "transcoding"],
    url: "https://docs.mux.com/",
  },
  {
    id: "api-youtube-data",
    name: "YouTube Data API v3",
    category: "Video",
    description: "Search channels, playlists, video captions, and live stream metadata.",
    auth: "API Key",
    https: true,
    tags: ["playlists", "channels", "metadata"],
    url: "https://developers.google.com/youtube/v3",
  },
  {
    id: "api-hackernews",
    name: "Hacker News Firebase API",
    category: "News",
    description: "Real-time JSON feed of top stories, comments, Ask HN, Show HN, and user profiles.",
    auth: "None",
    https: true,
    tags: ["tech-news", "realtime", "free"],
    url: "https://github.com/HackerNews/API",
  },
  {
    id: "api-gdelt",
    name: "GDELT Global Events API",
    category: "News",
    description: "Query global news coverage, sentiment, and multilingual event streams without auth.",
    auth: "None",
    https: true,
    tags: ["global", "media", "datasets"],
    url: "https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/",
  },
  {
    id: "api-rentcast",
    name: "RentCast Property & Rent API",
    category: "Real Estate",
    description: "US property records, automated rent estimates, and neighborhood market comparables.",
    auth: "API Key",
    https: true,
    tags: ["rentals", "valuations", "listings"],
    url: "https://developers.rentcast.io/",
  },
  {
    id: "api-census-housing",
    name: "US Census Housing & Geo API",
    category: "Real Estate",
    description: "Demographic, median rent, and housing unit statistics down to census tract granularity.",
    auth: "None",
    https: true,
    tags: ["demographics", "housing", "public-data"],
    url: "https://www.census.gov/data/developers.html",
  },
  {
    id: "api-search-console",
    name: "Google Search Console API",
    category: "SEO",
    description: "Inspect indexing status, organic search queries, impressions, CTR, and sitemaps.",
    auth: "OAuth2",
    https: true,
    tags: ["search", "sitemaps", "rankings"],
    url: "https://developers.google.com/webmaster-tools",
  },
  {
    id: "api-pagespeed",
    name: "PageSpeed Insights API",
    category: "SEO",
    description: "Run automated Lighthouse performance, Core Web Vitals, accessibility, and SEO audits.",
    auth: "API Key",
    https: true,
    tags: ["lighthouse", "vitals", "audits"],
    url: "https://developers.google.com/speed/docs/insights/v5/get-started",
  },
  {
    id: "api-remotive",
    name: "Remotive Remote Jobs API",
    category: "Jobs",
    description: "Public JSON feed of curated remote engineering, design, and product job openings.",
    auth: "None",
    https: true,
    tags: ["remote", "hiring", "feed"],
    url: "https://remotive.com/api-documentation",
  },
  {
    id: "api-adzuna",
    name: "Adzuna Job Search API",
    category: "Jobs",
    description: "Search job listings, salary histograms, and regional hiring trends across 16+ countries.",
    auth: "API Key",
    https: true,
    tags: ["salaries", "listings", "search"],
    url: "https://developer.adzuna.com/",
  },
];

export const LOCAL_LLM_MODELS: LocalModelSpec[] = [
  {
    id: "gemma-3-4b",
    name: "Gemma 3 4B Instruct",
    fileSlug: "gemma-3-4b-it-Q4_K_M.gguf",
    paramsB: 4,
    contextWindow: "128k",
    family: "Google Gemma",
    description: "Fast, compact multimodal-ready model suited for laptops and 8 GB unified memory.",
  },
  {
    id: "qwen-2.5-7b",
    name: "Qwen 2.5 7B Instruct",
    fileSlug: "qwen2.5-7b-instruct-q4_k_m.gguf",
    paramsB: 7,
    contextWindow: "32k",
    family: "Alibaba Qwen",
    description: "Strong coding and structured JSON generation at low memory footprint.",
  },
  {
    id: "llama-3.3-8b",
    name: "Llama 3.1 8B Instruct",
    fileSlug: "Meta-Llama-3.1-8B-Instruct-Q4_K_M.gguf",
    paramsB: 8,
    contextWindow: "128k",
    family: "Meta Llama",
    description: "Balanced general-purpose chat model with wide tool-calling support.",
  },
  {
    id: "deepseek-r1-8b",
    name: "DeepSeek-R1 Distill 8B",
    fileSlug: "DeepSeek-R1-Distill-Llama-8B-Q4_K_M.gguf",
    paramsB: 8,
    contextWindow: "32k",
    family: "DeepSeek",
    description: "Step-by-step reasoning distilled into an 8B footprint for local problem solving.",
  },
  {
    id: "qwen-2.5-14b",
    name: "Qwen 2.5 14B Instruct",
    fileSlug: "qwen2.5-14b-instruct-q4_k_m.gguf",
    paramsB: 14,
    contextWindow: "32k",
    family: "Alibaba Qwen",
    description: "Higher-accuracy workstation model for 16 GB+ Apple Silicon or RTX 4080/4090 GPUs.",
  },
];

export const QUANTIZATION_LEVELS: QuantizationLevel[] = [
  {
    id: "Q4_K_M",
    label: "Q4_K_M (4-bit)",
    bitsPerWeight: 4.85,
    qualityNote: "Best speed-to-memory balance for 8–16 GB machines",
  },
  {
    id: "Q5_K_M",
    label: "Q5_K_M (5-bit)",
    bitsPerWeight: 5.7,
    qualityNote: "Near-FP16 reasoning with ~60% less RAM",
  },
  {
    id: "Q8_0",
    label: "Q8_0 (8-bit)",
    bitsPerWeight: 8.5,
    qualityNote: "Virtually lossless quantization when memory allows",
  },
  {
    id: "FP16",
    label: "FP16 (16-bit)",
    bitsPerWeight: 16,
    qualityNote: "Full half-precision weights; high VRAM requirement",
  },
];

export const LEARNING_PROJECTS: LearningProject[] = [
  {
    id: "proj-tiny-gpt",
    category: "AI & LLMs",
    title: "Tiny GPT in Python",
    language: "Python 3.11 + PyTorch",
    summary: "Build a character/BPE tokenizer, causal self-attention Transformer block, and temperature/top-k sampler in ~140 lines.",
    milestones: [
      "Build encode/decode vocabulary mapping over sample text",
      "Implement single-head & multi-head causal self-attention mask",
      "Train next-token cross-entropy loop and sample tokens",
    ],
    checkCommand: "python3 -m pytest tests/test_tiny_gpt.py -q",
  },
  {
    id: "proj-kv-db",
    category: "Databases",
    title: "Append-Only KV Store",
    language: "Python / Go",
    summary: "Implement a Bitcask-style log-structured key-value database with in-memory keydir offsets and segment compaction.",
    milestones: [
      "Write binary record frames (CRC, key length, value length)",
      "Rebuild hash index on startup from log segments",
      "Compact stale tombstones without blocking reads",
    ],
    checkCommand: "python3 -m unittest tests/test_kv.py",
  },
  {
    id: "proj-mini-shell",
    category: "Shells",
    title: "POSIX Mini Shell",
    language: "C / Rust",
    summary: "Parse pipelines, handle fork/execvp, redirect stdin/stdout file descriptors, and support built-ins like cd and jobs.",
    milestones: [
      "Tokenize quotes, pipes, and redirections cleanly",
      "Wire pipe() file descriptors across child processes",
      "Handle SIGINT without killing the interactive prompt",
    ],
    checkCommand: "cargo test --quiet",
  },
  {
    id: "proj-2d-game",
    category: "Games",
    title: "Fixed-Timestep 2D Engine",
    language: "TypeScript + Canvas",
    summary: "Write an accumulator game loop, AABB swept collision detection, and sprite sheet animation from scratch.",
    milestones: [
      "Decouple 60 Hz physics tick from variable render FPS",
      "Resolve axis-separated tilemap collisions cleanly",
      "Add keyboard state buffer for responsive jumps",
    ],
    checkCommand: "npx tsx --test engine.test.ts",
  },
  {
    id: "proj-http-server",
    category: "Web Tools",
    title: "Zero-Dep HTTP/1.1 Server",
    language: "TypeScript / Node",
    summary: "Parse raw TCP socket HTTP requests, route path parameters, stream chunked responses, and serve static files safely.",
    milestones: [
      "Parse request line, headers, and Content-Length body",
      "Prevent directory traversal on static asset paths",
      "Support keep-alive connections and gzip compression",
    ],
    checkCommand: "npx tsx --test http_server.test.ts",
  },
];

export const TINY_GPT_PYTHON_FILES: Array<{ filename: string; step: string; code: string }> = [
  {
    filename: "01_tokenizer.py",
    step: "Tokenizer",
    code: `class CharTokenizer:
    def __init__(self, text: str) -> None:
        self.vocab = sorted(set(text))
        self.stoi = {ch: i for i, ch in enumerate(self.vocab)}
        self.itos = {i: ch for i, ch in enumerate(self.vocab)}

    @property
    def vocab_size(self) -> int:
        return len(self.vocab)

    def encode(self, s: str) -> list[int]:
        return [self.stoi[c] for c in s]

    def decode(self, ids: list[int]) -> str:
        return "".join(self.itos[i] for i in ids)

if __name__ == "__main__":
    tok = CharTokenizer("hello tiny gpt")
    ids = tok.encode("hello")
    assert tok.decode(ids) == "hello"
    print(f"Vocab={tok.vocab_size}, encoded={ids}")`,
  },
  {
    filename: "02_transformer.py",
    step: "Transformer Block",
    code: `import math
import torch
import torch.nn as nn
import torch.nn.functional as F

class CausalSelfAttention(nn.Module):
    def __init__(self, n_embd: int, n_head: int, block_size: int) -> None:
        super().__init__()
        assert n_embd % n_head == 0
        self.n_head = n_head
        self.qkv = nn.Linear(n_embd, 3 * n_embd, bias=False)
        self.proj = nn.Linear(n_embd, n_embd, bias=False)
        mask = torch.tril(torch.ones(block_size, block_size))
        self.register_buffer("mask", mask.view(1, 1, block_size, block_size))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        B, T, C = x.shape
        q, k, v = self.qkv(x).split(C, dim=2)
        hd = C // self.n_head
        q = q.view(B, T, self.n_head, hd).transpose(1, 2)
        k = k.view(B, T, self.n_head, hd).transpose(1, 2)
        v = v.view(B, T, self.n_head, hd).transpose(1, 2)
        att = (q @ k.transpose(-2, -1)) * (1.0 / math.sqrt(hd))
        att = att.masked_fill(self.mask[:, :, :T, :T] == 0, float("-inf"))
        y = F.softmax(att, dim=-1) @ v
        return self.proj(y.transpose(1, 2).contiguous().view(B, T, C))`,
  },
  {
    filename: "03_sample.py",
    step: "Next-Token Sampling",
    code: `import torch
import torch.nn.functional as F

@torch.no_grad()
def generate(model, idx: torch.Tensor, max_new_tokens: int,
             block_size: int, temperature: float = 0.8, top_k: int = 10):
    for _ in range(max_new_tokens):
        idx_cond = idx[:, -block_size:]
        logits = model(idx_cond)[:, -1, :] / max(temperature, 1e-4)
        if top_k is not None:
            v, _ = torch.topk(logits, min(top_k, logits.size(-1)))
            logits[logits < v[:, [-1]]] = float("-inf")
        probs = F.softmax(logits, dim=-1)
        next_id = torch.multinomial(probs, num_samples=1)
        idx = torch.cat((idx, next_id), dim=1)
    return idx`,
  },
];

export const GIT_MASTERY_WORKFLOWS: GitWorkflowItem[] = [
  {
    id: "git-undo-soft",
    group: "Safe Undo & Recovery",
    title: "Undo last commit (keep changes staged)",
    summary: "Moves HEAD back one commit while keeping all edited files intact in the staging area.",
    command: "git reset --soft HEAD~1",
  },
  {
    id: "git-reflog",
    group: "Safe Undo & Recovery",
    title: "Recover lost commits via reflog",
    summary: "Inspect every recent HEAD movement and restore a dropped commit hash safely.",
    command: "git reflog -n 15 && git reset --hard <SHA>",
    caution: "Check git status first so untracked work is never lost.",
  },
  {
    id: "git-untrack",
    group: "Safe Undo & Recovery",
    title: "Untrack sensitive file without deleting locally",
    summary: "Removes an accidentally staged secret or build artifact from the Git index only.",
    command: "git rm --cached .env && echo '.env' >> .gitignore",
  },
  {
    id: "git-worktree",
    group: "Worktrees & Parallel",
    title: "Work on two branches simultaneously",
    summary: "Check out another branch in a sibling directory without stashing current edits.",
    command: "git worktree add ../hotfix-branch main",
  },
  {
    id: "git-shallow",
    group: "Worktrees & Parallel",
    title: "Fast shallow clone for large repositories",
    summary: "Download only the latest commit snapshot to save disk space and clone time.",
    command: "git clone --depth 1 <repo-url>",
  },
  {
    id: "git-fixup",
    group: "Clean History",
    title: "Fixup & autosquash commit history",
    summary: "Attach a follow-up fix to an earlier commit and fold it automatically during interactive rebase.",
    command: "git commit --fixup <SHA> && git rebase -i --autosquash main",
  },
  {
    id: "git-force-lease",
    group: "Clean History",
    title: "Safe force push after rebasing",
    summary: "Never run git push -f on shared branches; lease verifies nobody else pushed first.",
    command: "git push --force-with-lease",
    caution: "Avoid raw git push --force on shared branches.",
  },
  {
    id: "git-bisect",
    group: "Regression & Config",
    title: "Automated regression hunting with bisect",
    summary: "Binary search commit history with a test command to pinpoint the exact breaking commit.",
    command: "git bisect start && git bisect bad && git bisect good <SHA> && git bisect run npm test",
  },
  {
    id: "git-defaults",
    group: "Regression & Config",
    title: "Recommended safe global defaults",
    summary: "Enable pull.rebase, autoStash, and readable graph aliases.",
    command: "git config --global pull.rebase true && git config --global rebase.autoStash true && git config --global alias.undo 'reset --soft HEAD~1'",
  },
];
