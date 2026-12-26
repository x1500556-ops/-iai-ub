import React, { useState } from "react";
import {
  Clock,
  Compass,
  Flame,
  History,
  Home,
  Mic,
  PlaySquare,
  Search,
  ShoppingBag,
  Sparkles,
  Tv,
  UserCircle,
  Video,
} from "lucide-react";

export function CompanyAiPreview() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handlePing(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-[#0A0A0A] text-white">
      <div className="flex items-center justify-between border-b border-neutral-800/80 px-6 py-5 sm:px-10">
        <span className="font-display text-base font-semibold tracking-tight text-white">
          CompanyAI
        </span>
        <div className="flex items-center gap-6 text-xs text-neutral-400">
          <span className="hidden sm:inline">How.com</span>
          <span className="hidden sm:inline">Email.com</span>
          <span className="hidden sm:inline">Face.com</span>
          <a
            href="#company-ping"
            className="rounded-md bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-950 hover:bg-neutral-200 whitespace-nowrap"
          >
            Ping the team
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-4xl space-y-16 px-6 py-14 sm:px-10 sm:py-20">
        <section className="space-y-6">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">
            The AI stack for modern humans
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Wherever life happens, our AI is there.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-neutral-300">
            One quiet intelligence across How.com, Email.com, and Face.com—built as a long-term trusted assistant across work and daily life.
          </p>
        </section>

        <section className="border-y border-neutral-800/80 py-6">
          <p className="text-xs text-neutral-500">Trusted by product and research teams at</p>
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm font-medium text-neutral-300 sm:grid-cols-4">
            <span>Northline Labs</span>
            <span>Kestrel Studio</span>
            <span>Harbor Systems</span>
            <span>Verge Works</span>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              name: "How.com",
              role: "Work & decisions",
              copy: "Turns scattered project threads into clear next steps with citations to your own notes.",
            },
            {
              name: "Email.com",
              role: "Calm correspondence",
              copy: "Drafts thoughtful replies, summarizes threads, and keeps urgent commitments visible.",
            },
            {
              name: "Face.com",
              role: "Human presence",
              copy: "Lightweight check-ins and personal reminders designed around real relationships.",
            },
          ].map((product) => (
            <div
              key={product.name}
              className="rounded-xl border border-neutral-800 bg-neutral-950 p-5 space-y-2"
            >
              <p className="text-xs text-neutral-400">{product.role}</p>
              <h2 className="text-lg font-semibold text-white">{product.name}</h2>
              <p className="text-sm leading-relaxed text-neutral-400">{product.copy}</p>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-4 border-t border-neutral-800/80 pt-10 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { title: "Shared memory", desc: "Context carries cleanly across every surface." },
            { title: "Simple controls", desc: "Inspect, edit, or forget any fact in one click." },
            { title: "Feels personal", desc: "Learns your cadence without noisy chatter." },
            { title: "Serious for work", desc: "Predictable outputs with zero fluff." },
            { title: "Human for life", desc: "Steps back when you do not need it." },
          ].map((feat) => (
            <div key={feat.title} className="space-y-1.5">
              <h3 className="text-sm font-medium text-white">{feat.title}</h3>
              <p className="text-xs leading-relaxed text-neutral-400">{feat.desc}</p>
            </div>
          ))}
        </section>

        <section
          id="company-ping"
          className="rounded-xl border border-neutral-800 bg-neutral-950 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6"
        >
          <div>
            <h2 className="text-lg font-semibold text-white">Ready to see the shared brain?</h2>
            <p className="mt-1 text-sm text-neutral-400">
              Leave an email to request early workspace access.
            </p>
          </div>
          <form onSubmit={handlePing} className="mt-4 flex gap-2 sm:mt-0">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              aria-label="Email for CompanyAI access"
              className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-white"
            />
            <button
              type="submit"
              className="rounded-lg bg-white px-4 py-2 text-xs font-medium text-neutral-950 hover:bg-neutral-200 whitespace-nowrap shrink-0"
            >
              Ping the team
            </button>
          </form>
        </section>
        {submitted && (
          <p className="text-xs text-neutral-300">
            Note recorded locally — the CompanyAI preview form works end-to-end.
          </p>
        )}
      </div>
    </div>
  );
}

const STREAM_VIDEOS = [
  {
    id: "v1",
    title: "Building a Local LLM Inference Engine in C++ from Scratch",
    channel: "Systems Craft",
    meta: "142K views · 2 days ago",
    duration: "28:14",
    category: "Programming",
  },
  {
    id: "v2",
    title: "Playwright vs Puppeteer vs Selenium — 2026 Benchmark",
    channel: "Browser Lab",
    meta: "89K views · 5 days ago",
    duration: "16:40",
    category: "Automation",
  },
  {
    id: "v3",
    title: "Tiny GPT: Tokenizer to Sampling in 140 Lines of Python",
    channel: "Neural Notebook",
    meta: "210K views · 1 week ago",
    duration: "34:05",
    category: "AI",
  },
  {
    id: "v4",
    title: "Git Worktrees Changed How I Ship Multiple Branches",
    channel: "Terminal Daily",
    meta: "64K views · 3 weeks ago",
    duration: "11:22",
    category: "DevTools",
  },
  {
    id: "v5",
    title: "Designing Calm Monochrome Interfaces That Age Well",
    channel: "Grid & Type",
    meta: "51K views · 1 month ago",
    duration: "19:08",
    category: "Design",
  },
  {
    id: "v6",
    title: "How HTTP/1.1 Keep-Alive Works Under the Hood",
    channel: "Packet Trace",
    meta: "118K views · 2 months ago",
    duration: "22:51",
    category: "Programming",
  },
];

export function StreamFeedPreview() {
  const [search, setSearch] = useState("");
  const [activeNav, setActiveNav] = useState("Home");
  const [signedInHint, setSignedInHint] = useState(false);

  const visibleVideos = STREAM_VIDEOS.filter((v) =>
    !search.trim()
      ? true
      : v.title.toLowerCase().includes(search.toLowerCase()) ||
        v.channel.toLowerCase().includes(search.toLowerCase()) ||
        v.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-900">
      <div className="flex items-center justify-between gap-4 border-b border-neutral-200 px-4 py-3">
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex h-6 w-8 items-center justify-center rounded-md bg-[#FF0000] text-white">
            <PlaySquare className="h-3.5 w-3.5" />
          </span>
          <span className="text-base font-bold tracking-tight text-neutral-950">YouTube</span>
        </div>

        <div className="flex max-w-lg flex-1 items-center gap-2">
          <div className="flex flex-1 overflow-hidden rounded-full border border-neutral-300 bg-white">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              aria-label="Search StreamFeed videos"
              className="w-full px-4 py-1.5 text-sm text-neutral-900 outline-none"
            />
            <button
              type="button"
              aria-label="Submit video search"
              className="border-l border-neutral-300 bg-neutral-50 px-4 text-neutral-700 hover:bg-neutral-100"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            aria-label="Voice search"
            onClick={() => setSearch("Tiny GPT")}
            className="rounded-full bg-neutral-100 p-2 text-neutral-800 hover:bg-neutral-200 shrink-0"
          >
            <Mic className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setSignedInHint((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-medium text-[#065FD4] hover:bg-blue-50 whitespace-nowrap shrink-0"
        >
          <UserCircle className="h-4 w-4" />
          Sign in
        </button>
      </div>

      <div className="flex">
        <aside className="hidden w-52 shrink-0 border-r border-neutral-200 p-3 md:block">
          <div className="space-y-1">
            {[
              { label: "Home", icon: Home },
              { label: "Shorts", icon: Flame },
              { label: "Subscriptions", icon: Tv },
              { label: "You", icon: UserCircle },
              { label: "History", icon: History },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveNav(item.label)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium ${
                    activeNav === item.label
                      ? "bg-neutral-100 text-neutral-950"
                      : "text-neutral-700 hover:bg-neutral-50"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="my-3 border-t border-neutral-200 pt-3">
            <p className="px-3 pb-1 text-xs font-semibold text-neutral-500">Explore</p>
            {[
              { label: "Shopping", icon: ShoppingBag },
              { label: "Music", icon: Compass },
              { label: "Movies & TV", icon: Video },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveNav(item.label)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs text-neutral-700 hover:bg-neutral-50"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="my-3 border-t border-neutral-200 pt-3">
            <p className="px-3 pb-1 text-xs font-semibold text-neutral-500">More from YouTube</p>
            {["YouTube Premium", "YouTube TV", "YouTube Music", "YouTube Kids"].map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => setActiveNav(label)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs text-neutral-700 hover:bg-neutral-50"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FF0000]" />
                {label}
              </button>
            ))}
          </div>
        </aside>

        <div className="flex-1 space-y-6 p-5">
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-6 text-center">
            <h2 className="text-lg font-semibold text-neutral-950">
              Try searching to get started
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              {signedInHint
                ? "Signed-out preview mode active — search or browse recommended videos below."
                : "Start watching videos to help us build a feed of videos you'll love."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleVideos.map((vid) => (
              <article key={vid.id} className="space-y-2.5">
                <div className="relative flex aspect-video items-end justify-end rounded-xl bg-neutral-900 p-2.5">
                  <span className="rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-mono text-white tabular-nums">
                    {vid.duration}
                  </span>
                </div>
                <div>
                  <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-950">
                    {vid.title}
                  </h3>
                  <p className="mt-1 text-xs text-neutral-600">
                    {vid.channel} · {vid.meta}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
