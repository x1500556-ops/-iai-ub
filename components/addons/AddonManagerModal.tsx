import React, { useState } from "react";
import { Check, Copy, Plus, Power, Puzzle, Trash2, X } from "lucide-react";
import {
  ADDON_SDK_TEMPLATE,
  CORE_TOP_VIEWS,
  SAMPLE_ADDON_TEMPLATES,
  type AddonManifest,
} from "../../lib/addons";

interface AddonManagerModalProps {
  isOpen: boolean;
  addons: AddonManifest[];
  onClose: () => void;
  onInstallAddon: (manifest: unknown) => Promise<{ ok: boolean; error?: string }>;
  onToggleAddon: (id: string, enabled: boolean) => Promise<void>;
  onDeleteAddon: (id: string) => Promise<void>;
}

export function AddonManagerModal({
  isOpen,
  addons,
  onClose,
  onInstallAddon,
  onToggleAddon,
  onDeleteAddon,
}: AddonManagerModalProps) {
  const [manifestText, setManifestText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);
  const [copiedSdk, setCopiedSdk] = useState(false);

  if (!isOpen) return null;

  const installedIds = new Set(addons.map((a) => a.id));

  async function handleInstallSample(template: AddonManifest) {
    setError(null);
    setInstalling(true);
    const res = await onInstallAddon(template);
    setInstalling(false);
    if (!res.ok) {
      setError(res.error || "Could not install add-on pack.");
    }
  }

  async function handleInstallCustomJson(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(manifestText);
    } catch {
      setError("Invalid JSON manifest. Check commas, quotes, and brackets.");
      return;
    }
    setInstalling(true);
    const res = await onInstallAddon(parsed);
    setInstalling(false);
    if (!res.ok) {
      setError(res.error || "Add-on manifest validation failed.");
      return;
    }
    setManifestText("");
  }

  async function handleCopySdk() {
    try {
      await navigator.clipboard.writeText(ADDON_SDK_TEMPLATE);
      setCopiedSdk(true);
      setTimeout(() => setCopiedSdk(false), 1500);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="addon-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <Puzzle className="h-4 w-4 text-slate-700" />
            <h2 id="addon-modal-title" className="text-base font-semibold text-slate-900">
              Modular Add-Ons &amp; Extension Slots
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add-on manager"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Starter Modular Packs */}
          <section className="space-y-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                1-Click Starter Packs
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Plug new CodeCrafter tracks, Composio actions, and Git tricks straight into the playground.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SAMPLE_ADDON_TEMPLATES.map((tpl) => {
                const isInstalled = installedIds.has(tpl.id);
                return (
                  <div
                    key={tpl.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                  >
                    <div>
                      <p className="text-[11px] font-mono text-slate-500">
                        {tpl.slot} · v{tpl.version}
                      </p>
                      <h4 className="mt-0.5 text-sm font-semibold text-slate-900">{tpl.name}</h4>
                      <p className="mt-1 text-xs text-slate-600">{tpl.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={installing || isInstalled}
                      onClick={() => handleInstallSample(tpl)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                    >
                      {isInstalled ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      {isInstalled ? "Installed" : "Install Pack"}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Installed Add-Ons & Core Modules */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Registered Modules ({CORE_TOP_VIEWS.length + addons.length})
            </h3>
            <div className="space-y-2">
              {addons.map((addon) => (
                <div
                  key={addon.id}
                  data-testid="installed-addon-row"
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-slate-500">
                      {addon.id} · {addon.slot} · v{addon.version}
                    </p>
                    <p className="text-sm font-semibold text-slate-900">{addon.name}</p>
                    <p className="text-xs text-slate-600">{addon.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleAddon(addon.id, !addon.enabled)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                        addon.enabled
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-white text-slate-600"
                      }`}
                    >
                      <Power className="h-3.5 w-3.5" />
                      {addon.enabled ? "Enabled" : "Disabled"}
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove add-on ${addon.name}`}
                      onClick={() => onDeleteAddon(addon.id)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {CORE_TOP_VIEWS.map((core) => (
                <div
                  key={core.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      {core.label}{" "}
                      <span className="font-mono font-normal text-slate-500">· core module</span>
                    </p>
                    <p className="text-xs text-slate-500">{core.description}</p>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-emerald-700 shrink-0">
                    ACTIVE
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Custom JSON Manifest Installer */}
          <section className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Install Custom Add-On JSON
              </h3>
              <button
                type="button"
                onClick={handleCopySdk}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
              >
                {copiedSdk ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedSdk ? "Copied SDK Template" : "Copy TS SDK Template"}
              </button>
            </div>

            <form onSubmit={handleInstallCustomJson} className="space-y-2.5">
              <textarea
                value={manifestText}
                onChange={(e) => setManifestText(e.target.value)}
                rows={4}
                spellCheck={false}
                aria-label="Custom add-on manifest JSON"
                placeholder='{"id":"my-view","name":"Docs Tab","slot":"top-view","description":"Custom workspace tab","embedUrl":"https://example.com"}'
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 outline-none focus:border-slate-900"
              />
              {error && (
                <p role="alert" className="text-xs text-red-600">
                  {error}
                </p>
              )}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={installing}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {installing ? "Installing..." : "Install Custom Add-On"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
