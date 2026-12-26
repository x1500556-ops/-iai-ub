import React from "react";
import {
  ArrowUpRight,
  Bookmark,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { TOOL_SECTIONS } from "../../lib/catalogs";
import { filterTools } from "../../lib/workbench";
import type { ToolEntry, ToolSection } from "../../lib/types";

interface HubHomeProps {
  tools: ToolEntry[];
  loading: boolean;
  query: string;
  onQueryChange: (val: string) => void;
  activeSection: ToolSection | "All";
  onSectionChange: (sec: ToolSection | "All") => void;
  manageMode: boolean;
  onToggleManageMode: () => void;
  onOpenTool: (tool: ToolEntry) => void;
  onTogglePin: (tool: ToolEntry) => void;
  onEditTool: (tool: ToolEntry) => void;
  onDeleteTool: (tool: ToolEntry) => void;
  onOpenAddModal: () => void;
  onResetDefaults: () => void;
  addonCount?: number;
  onOpenAddons?: () => void;
}

export function HubHome({
  tools,
  loading,
  query,
  onQueryChange,
  activeSection,
  onSectionChange,
  manageMode,
  onToggleManageMode,
  onOpenTool,
  onTogglePin,
  onEditTool,
  onDeleteTool,
  onOpenAddModal,
  onResetDefaults,
  addonCount = 0,
  onOpenAddons,
}: HubHomeProps) {
  const filtered = filterTools(tools, { query, section: activeSection });
  const pinnedTools = tools.filter((t) => t.pinned);
  const showPinnedStrip = activeSection === "All" && !query.trim() && pinnedTools.length > 0;

  const groupedSections = TOOL_SECTIONS.map((sec) => ({
    section: sec,
    items: filtered.filter((t) => t.section === sec),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Your Apps &amp; Developer Tools
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Open built-in directories, local AI runners, and UI sandboxes from one place, or add custom web tools.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onOpenAddons && (
            <button
              type="button"
              onClick={onOpenAddons}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Add-Ons ({addonCount})
            </button>
          )}
          <button
            type="button"
            onClick={onToggleManageMode}
            className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              manageMode
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {manageMode ? "Done Managing" : "Manage Tools"}
          </button>
        </div>
      </section>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search apps, catalogs, or runtimes..."
            aria-label="Search apps and tools"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-slate-900"
          />
        </div>

        <div
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          role="tablist"
          aria-label="Filter tools by section"
        >
          {(["All", ...TOOL_SECTIONS] as const).map((sec) => {
            const active = activeSection === sec;
            return (
              <button
                key={sec}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSectionChange(sec)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {sec}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : (
        <>
          {showPinnedStrip && (
            <section aria-labelledby="pinned-heading" className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 id="pinned-heading" className="text-sm font-semibold text-slate-900">
                  Quick Access
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">
                  {pinnedTools.length} pinned
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {pinnedTools.map((tool) => (
                  <ToolCard
                    key={`pinned-${tool.id}`}
                    tool={tool}
                    manageMode={manageMode}
                    onOpen={() => onOpenTool(tool)}
                    onTogglePin={() => onTogglePin(tool)}
                    onEdit={() => onEditTool(tool)}
                    onDelete={() => onDeleteTool(tool)}
                  />
                ))}
              </div>
            </section>
          )}

          {groupedSections.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
              <p className="text-base font-medium text-slate-900">No matching tools found</p>
              <p className="mt-1 text-sm text-slate-500">
                Try another search term, switch sections, or add a new tool to your workspace.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onQueryChange("");
                    onSectionChange("All");
                  }}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  Clear Filters
                </button>
                <button
                  type="button"
                  onClick={onOpenAddModal}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  Add Tool
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-9">
              {groupedSections.map((group) => (
                <section
                  key={group.section}
                  aria-labelledby={`section-${group.section}`}
                  className="space-y-3.5"
                >
                  <div className="flex items-baseline justify-between border-b border-slate-200/80 pb-2">
                    <h2
                      id={`section-${group.section}`}
                      className="text-sm font-semibold text-slate-900"
                    >
                      {group.section}
                    </h2>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {group.items.length} {group.items.length === 1 ? "tool" : "tools"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {group.items.map((tool) => (
                      <ToolCard
                        key={tool.id}
                        tool={tool}
                        manageMode={manageMode}
                        onOpen={() => onOpenTool(tool)}
                        onTogglePin={() => onTogglePin(tool)}
                        onEdit={() => onEditTool(tool)}
                        onDelete={() => onDeleteTool(tool)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {manageMode && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4">
              <div>
                <p className="text-sm font-medium text-slate-900">Restore default workspace tools</p>
                <p className="text-xs text-slate-500">
                  Re-seeds the 9 built-in tools and clears custom modifications.
                </p>
              </div>
              <button
                type="button"
                onClick={onResetDefaults}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Defaults
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

interface ToolCardProps {
  tool: ToolEntry;
  manageMode: boolean;
  onOpen: () => void;
  onTogglePin: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function ToolCard({
  tool,
  manageMode,
  onOpen,
  onTogglePin,
  onEdit,
  onDelete,
}: ToolCardProps) {
  return (
    <article
      data-testid="tool-card"
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">
              <span>{tool.section}</span>
              <span aria-hidden="true"> · </span>
              <span>{tool.runtime}</span>
            </p>
            <h3 className="mt-1 truncate text-base font-semibold text-slate-900">{tool.name}</h3>
          </div>
          <button
            type="button"
            onClick={onTogglePin}
            aria-label={`${tool.pinned ? "Unpin" : "Pin"} ${tool.name}`}
            aria-pressed={tool.pinned}
            className={`rounded-lg p-1.5 transition-colors shrink-0 ${
              tool.pinned
                ? "text-amber-600 hover:bg-amber-50"
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            }`}
          >
            <Bookmark className={`h-4 w-4 ${tool.pinned ? "fill-amber-500" : ""}`} />
          </button>
        </div>

        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {tool.description}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
        {tool.kind === "external" && tool.url ? (
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            Open Link
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        ) : (
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            Open Tool
          </button>
        )}

        {manageMode && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Edit ${tool.name}`}
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Remove ${tool.name}`}
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
