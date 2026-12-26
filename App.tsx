import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, Plus } from "lucide-react";
import { AddonManagerModal } from "./components/addons/AddonManagerModal";
import { renderRegisteredToolModule } from "./components/addons/addonRegistry";
import { CodeCrafterPlayground } from "./components/codecrafter/CodeCrafterPlayground";
import { AddToolModal } from "./components/workbench/AddToolModal";
import { HubHome } from "./components/workbench/HubHome";
import { PluginWheelView } from "./components/wheel/PluginWheelView";
import {
  CORE_TOP_VIEWS,
  getEnabledTopViewAddons,
  type AddonManifest,
} from "./lib/addons";
import type { BuiltinModuleId, ToolEntry, ToolSection } from "./lib/types";

export default function App() {
  const [topView, setTopView] = useState<string>("codecrafter");
  const [tools, setTools] = useState<ToolEntry[]>([]);
  const [addons, setAddons] = useState<AddonManifest[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeSection, setActiveSection] = useState<ToolSection | "All">("All");
  const [activeModule, setActiveModule] = useState<BuiltinModuleId | null>(null);
  const [manageMode, setManageMode] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [addonModalOpen, setAddonModalOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<ToolEntry | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch("/api/tools").then((r) => r.json()).catch(() => ({})),
      fetch("/api/addons").then((r) => r.json()).catch(() => ({})),
    ])
      .then(([toolsData, addonsData]) => {
        if (!mounted) return;
        if (Array.isArray(toolsData?.tools)) setTools(toolsData.tools);
        if (Array.isArray(addonsData?.addons)) setAddons(addonsData.addons);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const dynamicTopAddons = useMemo(() => getEnabledTopViewAddons(addons), [addons]);

  const navItems = useMemo(
    () => [
      ...CORE_TOP_VIEWS.map((v) => ({ id: v.id, label: v.label })),
      ...dynamicTopAddons.map((a) => ({ id: a.id, label: a.name })),
    ],
    [dynamicTopAddons]
  );

  async function handleSaveTool(payload: {
    id?: string;
    name: string;
    section: ToolSection;
    description: string;
    url: string;
    runtime: string;
    pinned: boolean;
  }): Promise<{ ok: boolean; error?: string }> {
    try {
      if (payload.id) {
        const res = await fetch(`/api/tools/${encodeURIComponent(payload.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || "Update failed." };
        setTools((prev) => prev.map((t) => (t.id === payload.id ? data.tool : t)));
        return { ok: true };
      }

      const res = await fetch("/api/tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || "Could not add tool." };
      setTools((prev) => [data.tool, ...prev]);
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error while saving tool." };
    }
  }

  async function handleTogglePin(tool: ToolEntry) {
    const nextPinned = !tool.pinned;
    setTools((prev) => prev.map((t) => (t.id === tool.id ? { ...t, pinned: nextPinned } : t)));
    await fetch(`/api/tools/${encodeURIComponent(tool.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pinned: nextPinned }),
    }).catch(() => {});
  }

  async function handleDeleteTool(tool: ToolEntry) {
    setTools((prev) => prev.filter((t) => t.id !== tool.id));
    await fetch(`/api/tools/${encodeURIComponent(tool.id)}`, {
      method: "DELETE",
    }).catch(() => {});
  }

  async function handleResetDefaults() {
    const res = await fetch("/api/tools/reset", { method: "POST" });
    const data = await res.json();
    if (Array.isArray(data.tools)) {
      setTools(data.tools);
    }
  }

  async function handleInstallAddon(
    manifest: unknown
  ): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await fetch("/api/addons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(manifest),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || "Could not install add-on." };
      if (Array.isArray(data.addons)) setAddons(data.addons);
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error while installing add-on." };
    }
  }

  async function handleToggleAddon(id: string, enabled: boolean) {
    const res = await fetch(`/api/addons/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled }),
    }).catch(() => null);
    if (!res?.ok) return;
    const data = await res.json();
    if (Array.isArray(data.addons)) setAddons(data.addons);
    if (!enabled && topView === id) {
      setTopView("codecrafter");
    }
  }

  async function handleDeleteAddon(id: string) {
    const res = await fetch(`/api/addons/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }).catch(() => null);
    if (!res?.ok) return;
    const data = await res.json();
    if (Array.isArray(data.addons)) setAddons(data.addons);
    if (topView === id) {
      setTopView("codecrafter");
    }
  }

  function navigateTop(viewId: string) {
    setTopView(viewId);
    setActiveModule(null);
    if (viewId === "hub") {
      setActiveSection("All");
      setManageMode(false);
    }
  }

  const activeToolEntry = tools.find((t) => t.moduleId === activeModule);
  const customTopAddon = dynamicTopAddons.find((a) => a.id === topView);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => navigateTop("codecrafter")}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Workbench
          </button>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex overflow-x-auto"
          >
            {navItems.map((item) => {
              const isActive =
                item.id === "hub"
                  ? topView === "hub" || activeModule !== null
                  : topView === item.id && activeModule === null;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTop(item.id)}
                  className={`transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 ${
                    isActive ? "text-slate-900 underline underline-offset-8" : ""
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              setEditingTool(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Tool
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div
          className="mb-5 flex flex-wrap gap-1.5 md:hidden"
          role="navigation"
          aria-label="Mobile view switcher"
        >
          {navItems.map((item) => {
            const isActive =
              item.id === "hub"
                ? topView === "hub" || activeModule !== null
                : topView === item.id && !activeModule;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTop(item.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  isActive
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {activeModule ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveModule(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Workbench
              </button>
              {activeToolEntry && (
                <span className="text-xs text-slate-500">
                  {activeToolEntry.section} · {activeToolEntry.runtime}
                </span>
              )}
            </div>

            {renderRegisteredToolModule(activeModule)}
          </div>
        ) : topView === "codecrafter" ? (
          <CodeCrafterPlayground
            addons={addons}
            onOpenAddonManager={() => setAddonModalOpen(true)}
          />
        ) : topView === "wheel" ? (
          <PluginWheelView />
        ) : customTopAddon ? (
          <section className="space-y-4">
            <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-mono text-slate-500">
                  {customTopAddon.id} · v{customTopAddon.version} · External Add-On
                </p>
                <h1 className="mt-1 text-2xl font-semibold text-slate-900">
                  {customTopAddon.name}
                </h1>
                <p className="mt-1 text-sm text-slate-600">{customTopAddon.description}</p>
              </div>
              {customTopAddon.embedUrl && (
                <a
                  href={customTopAddon.embedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  Open External App
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
            {customTopAddon.embedUrl && (
              <iframe
                title={customTopAddon.name}
                src={customTopAddon.embedUrl}
                sandbox="allow-scripts allow-same-origin allow-forms"
                className="h-[70vh] w-full rounded-xl border border-slate-200 bg-white"
              />
            )}
          </section>
        ) : (
          <HubHome
            tools={tools}
            loading={loading}
            query={query}
            onQueryChange={setQuery}
            activeSection={activeSection}
            onSectionChange={setActiveSection}
            manageMode={manageMode}
            onToggleManageMode={() => setManageMode((m) => !m)}
            onOpenTool={(tool) => {
              if (tool.moduleId) {
                setActiveModule(tool.moduleId);
              }
            }}
            onTogglePin={handleTogglePin}
            onEditTool={(tool) => {
              setEditingTool(tool);
              setModalOpen(true);
            }}
            onDeleteTool={handleDeleteTool}
            onOpenAddModal={() => {
              setEditingTool(null);
              setModalOpen(true);
            }}
            onResetDefaults={handleResetDefaults}
            addonCount={addons.filter((a) => a.enabled).length}
            onOpenAddons={() => setAddonModalOpen(true)}
          />
        )}
      </main>

      <AddToolModal
        isOpen={modalOpen}
        editingTool={editingTool}
        onClose={() => {
          setModalOpen(false);
          setEditingTool(null);
        }}
        onSave={handleSaveTool}
      />

      <AddonManagerModal
        isOpen={addonModalOpen}
        addons={addons}
        onClose={() => setAddonModalOpen(false)}
        onInstallAddon={handleInstallAddon}
        onToggleAddon={handleToggleAddon}
        onDeleteAddon={handleDeleteAddon}
      />
    </div>
  );
}