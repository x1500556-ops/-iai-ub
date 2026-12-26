import React, { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { API_CATEGORIES, PUBLIC_APIS } from "../../lib/catalogs";
import { filterPublicApis } from "../../lib/workbench";
import type { ApiAuthType, ApiCategory } from "../../lib/types";

export function ApiDirectoryTool() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ApiCategory | "All">("All");
  const [auth, setAuth] = useState<ApiAuthType | "All">("All");

  const filtered = useMemo(
    () => filterPublicApis(PUBLIC_APIS, { query, category, auth }),
    [query, category, auth]
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Public APIs Directory
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Discover production APIs across AI, automation, business, ecommerce, developer tools, social media, travel, video, news, real estate, SEO, and jobs.
        </p>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search APIs, tags, or use cases..."
            aria-label="Search public APIs"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-slate-900"
          />
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="api-auth-filter" className="text-xs font-medium text-slate-600">
            Auth:
          </label>
          <select
            id="api-auth-filter"
            value={auth}
            onChange={(e) => setAuth(e.target.value as ApiAuthType | "All")}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 outline-none focus:border-slate-900"
          >
            <option value="All">All Auth Modes</option>
            <option value="None">No Auth</option>
            <option value="API Key">API Key</option>
            <option value="OAuth2">OAuth2</option>
          </select>
        </div>
      </div>

      <div
        className="flex flex-wrap gap-1.5"
        role="tablist"
        aria-label="Filter APIs by category"
      >
        {(["All", ...API_CATEGORIES] as const).map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-slate-500 tabular-nums">
        {filtered.length} APIs listed
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-900">No APIs match this filter.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setAuth("All");
            }}
            className="mt-3 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="divide-y divide-slate-100">
            {filtered.map((api) => (
              <div
                key={api.id}
                className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <h2 className="text-sm font-semibold text-slate-900">{api.name}</h2>
                    <span className="text-xs text-slate-500">
                      {api.category} · Auth: {api.auth} · {api.https ? "HTTPS" : "Local HTTP"}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">{api.description}</p>
                  <p className="text-xs font-mono text-slate-400">{api.tags.join(" · ")}</p>
                </div>

                <a
                  href={api.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 sm:self-center whitespace-nowrap shrink-0"
                >
                  Open Docs
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
