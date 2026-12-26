import React, { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { HEADLESS_BROWSERS, HEADLESS_CATEGORIES } from "../../lib/catalogs";
import { filterHeadlessBrowsers } from "../../lib/workbench";
import type { HeadlessCategory } from "../../lib/types";

export function HeadlessBrowsersTool() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<HeadlessCategory | "All">("All");
  const [language, setLanguage] = useState("All");

  const allLanguages = useMemo(() => {
    const set = new Set<string>();
    HEADLESS_BROWSERS.forEach((b) => b.languages.forEach((l) => set.add(l)));
    return ["All", ...Array.from(set).sort()];
  }, []);

  const filtered = useMemo(
    () => filterHeadlessBrowsers(HEADLESS_BROWSERS, { query, category, language }),
    [query, category, language]
  );

  const grouped = useMemo(
    () =>
      HEADLESS_CATEGORIES.map((cat) => ({
        category: cat,
        items: filtered.filter((item) => item.category === cat),
      })).filter((g) => g.items.length > 0),
    [filtered]
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Headless Browsers &amp; Automation Tools
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Curated reference comparing browser engines, multi-drivers, Chromium DevTools controllers, legacy PhantomJS-era drivers, and agentic scraping frameworks.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by tool name, license, or capability..."
            aria-label="Search headless browser tools"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-slate-900"
          />
        </div>

        <div className="md:col-span-4">
          <label htmlFor="headless-cat" className="sr-only">
            Filter by category
          </label>
          <select
            id="headless-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value as HeadlessCategory | "All")}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
          >
            <option value="All">All Categories</option>
            {HEADLESS_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="headless-lang" className="sr-only">
            Filter by language
          </label>
          <select
            id="headless-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-slate-900"
          >
            {allLanguages.map((lang) => (
              <option key={lang} value={lang}>
                {lang === "All" ? "All Languages" : lang}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-xs text-slate-500 tabular-nums">
        Showing {filtered.length} of {HEADLESS_BROWSERS.length} tools
      </p>

      {grouped.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-900">No tools match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setLanguage("All");
            }}
            className="mt-3 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map((group) => (
            <section key={group.category} className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-slate-200 pb-2">
                <h2 className="text-base font-semibold text-slate-900">{group.category}</h2>
                <span className="text-xs text-slate-500 tabular-nums">{group.items.length}</span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {group.items.map((tool) => (
                  <article
                    key={tool.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-base font-semibold text-slate-900">{tool.name}</h3>
                        <span className="text-xs font-mono text-slate-500 shrink-0">
                          {tool.license}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {tool.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <p className="truncate text-xs text-slate-500">
                        {tool.languages.join(" · ")}
                      </p>
                      <a
                        href={tool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 hover:underline whitespace-nowrap shrink-0"
                      >
                        Docs / Repo
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
