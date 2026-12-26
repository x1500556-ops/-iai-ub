import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { TOOL_SECTIONS } from "../../lib/catalogs";
import type { ToolEntry, ToolSection } from "../../lib/types";

interface AddToolModalProps {
  isOpen: boolean;
  editingTool: ToolEntry | null;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    name: string;
    section: ToolSection;
    description: string;
    url: string;
    runtime: string;
    pinned: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
}

export function AddToolModal({ isOpen, editingTool, onClose, onSave }: AddToolModalProps) {
  const [name, setName] = useState("");
  const [section, setSection] = useState<ToolSection>("Custom");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [runtime, setRuntime] = useState("Web App");
  const [pinned, setPinned] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTool) {
      setName(editingTool.name);
      setSection(editingTool.section);
      setDescription(editingTool.description);
      setUrl(editingTool.url || "");
      setRuntime(editingTool.runtime);
      setPinned(editingTool.pinned);
    } else {
      setName("");
      setSection("Custom");
      setDescription("");
      setUrl("");
      setRuntime("Web App");
      setPinned(false);
    }
    setError(null);
  }, [isOpen, editingTool]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await onSave({
        id: editingTool?.id,
        name,
        section,
        description,
        url: editingTool?.kind === "builtin" ? "https://localhost" : url,
        runtime,
        pinned,
      });
      if (!res.ok) {
        setError(res.error || "Could not save tool.");
      } else {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  }

  const isBuiltinEdit = editingTool?.kind === "builtin";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tool-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 id="tool-modal-title" className="text-lg font-semibold text-slate-900">
            {editingTool ? "Edit Tool" : "Add App or Tool"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="tool-name" className="block text-sm font-medium text-slate-700">
              Name
            </label>
            <input
              id="tool-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Local DevDocs"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tool-section" className="block text-sm font-medium text-slate-700">
                Section
              </label>
              <select
                id="tool-section"
                value={section}
                onChange={(e) => setSection(e.target.value as ToolSection)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
              >
                {TOOL_SECTIONS.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tool-runtime" className="block text-sm font-medium text-slate-700">
                Type / Runtime
              </label>
              <input
                id="tool-runtime"
                type="text"
                value={runtime}
                onChange={(e) => setRuntime(e.target.value)}
                placeholder="Web App, CLI, Docs"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
          </div>

          {!isBuiltinEdit && (
            <div>
              <label htmlFor="tool-url" className="block text-sm font-medium text-slate-700">
                URL
              </label>
              <input
                id="tool-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://devdocs.io"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
          )}

          <div>
            <label htmlFor="tool-description" className="block text-sm font-medium text-slate-700">
              Short description
            </label>
            <textarea
              id="tool-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this tool help you do?"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            Pin to Quick Access at top of workspace
          </label>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {submitting ? "Saving..." : editingTool ? "Save Changes" : "Save Tool"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
