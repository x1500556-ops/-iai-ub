import type {
  CodeCrafterTrack,
  ComposioActionSpec,
  GitTrickItem,
} from "./codecrafter";

export type AddonSlot = "top-view" | "playground-pack";

export interface AddonManifest {
  id: string;
  name: string;
  version: string;
  slot: AddonSlot;
  description: string;
  enabled: boolean;
  builtin?: boolean;
  embedUrl?: string;
  tracks?: CodeCrafterTrack[];
  composioActions?: ComposioActionSpec[];
  gitTricks?: GitTrickItem[];
}

export interface CoreTopViewDef {
  id: "codecrafter" | "hub" | "wheel";
  label: string;
  description: string;
}

export const CORE_TOP_VIEWS: CoreTopViewDef[] = [
  {
    id: "codecrafter",
    label: "CodeCrafter AI",
    description: "Systems challenge tracks, Composio SDK builder, and Git tricks.",
  },
  {
    id: "hub",
    label: "Tools",
    description: "Curated workbench hub for developer directories, local AI, and custom links.",
  },
  {
    id: "wheel",
    label: "Pinchy Wheel",
    description: "Hub-and-spoke plugin architecture with RSIS808 approval gate.",
  },
];

export const SAMPLE_ADDON_TEMPLATES: AddonManifest[] = [
  {
    id: "pack-sqlite-challenge",
    name: "SQLite Challenge & Release Pack",
    version: "1.0.0",
    slot: "playground-pack",
    description:
      "Adds a 'Build your own SQLite' B-tree header stage, GitHub release Composio action, and Git tag workflow trick.",
    enabled: true,
    tracks: [
      {
        id: "sqlite",
        name: "Build your own SQLite",
        language: "Python",
        summary: "Inspect SQLite database file headers, page sizes, and table counts.",
        stages: [
          {
            stage: 1,
            title: "Read SQLite page size from 100-byte header",
            goal: "Read bytes 16..18 big-endian from a .db file and return the page size (65536 if value is 1).",
            starterCode: `import struct\n\ndef read_page_size(header: bytes) -> int:\n    assert header[:16] == b"SQLite format 3\\x00"\n    raw = struct.unpack(">H", header[16:18])[0]\n    return 65536 if raw == 1 else raw`,
            requiredPatterns: ["SQLite format 3", "unpack", "65536"],
            hint: "The page size is stored as a 2-byte big-endian unsigned integer at byte offset 16.",
          },
        ],
      },
    ],
    composioActions: [
      {
        id: "github-release",
        app: "GitHub",
        action: "GITHUB_CREATE_A_RELEASE",
        description: "Publish a tagged GitHub release once all CodeCrafter stages pass.",
        samplePayload: {
          owner: "xksh808",
          repo: "codecrafter-sqlite",
          tag_name: "v0.1.0",
        },
      },
    ],
    gitTricks: [
      {
        id: "trick-annotated-tag",
        category: "Workflow",
        title: "Create an annotated release tag cleanly",
        whenToUse: "Mark a verified stage milestone before publishing a release build.",
        command: 'git tag -a v0.1.0 -m "Pass stage 1 header check" && git push --tags',
      },
    ],
  },
  {
    id: "pack-ops-composio",
    name: "Automation & Webhook Add-On",
    version: "1.0.0",
    slot: "playground-pack",
    description:
      "Plugs in a Gmail triage action and a clean stash-branch recovery trick.",
    enabled: true,
    composioActions: [
      {
        id: "slack-digest",
        app: "Slack",
        action: "SLACK_LIST_ALL_CHANNELS",
        description: "Discover target Slack channels before posting automated stage digests.",
        samplePayload: {
          types: "public_channel",
          limit: "20",
        },
      },
    ],
    gitTricks: [
      {
        id: "trick-stash-branch",
        category: "Recovery",
        title: "Turn messy local edits into a clean branch",
        whenToUse: "You started hacking on main and want those changes on a feature branch.",
        command: "git switch -c feat/addon-work && git add -A && git commit -m 'wip: addon'",
      },
    ],
  },
];

export const ADDON_SDK_TEMPLATE = `// Drop into components/addons/ and register in addonRegistry.tsx
import type { AddonManifest } from "../../lib/addons";

export const myCustomAddon: AddonManifest = {
  id: "my-custom-pack",
  name: "My Custom Add-On",
  version: "1.0.0",
  slot: "playground-pack", // or "top-view"
  description: "Adds custom challenge tracks, Composio actions, or Git tricks.",
  enabled: true,
  tracks: [],
  composioActions: [],
  gitTricks: [],
};`;

export function validateAddonManifest(
  input: unknown
): { ok: true; manifest: AddonManifest } | { ok: false; error: string } {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Manifest must be a JSON object." };
  }
  const obj = input as Record<string, unknown>;

  const id = typeof obj.id === "string" ? obj.id.trim().toLowerCase() : "";
  if (!/^[a-z0-9-]{2,48}$/.test(id)) {
    return {
      ok: false,
      error: "Add-on 'id' must be 2–48 lowercase letters, numbers, or hyphens.",
    };
  }
  if (["codecrafter", "hub", "wheel"].includes(id)) {
    return { ok: false, error: `ID '${id}' is reserved by a core workspace view.` };
  }

  const name = typeof obj.name === "string" ? obj.name.trim() : "";
  if (name.length < 2 || name.length > 64) {
    return { ok: false, error: "Add-on 'name' must be between 2 and 64 characters." };
  }

  const slot = obj.slot === "top-view" || obj.slot === "playground-pack" ? obj.slot : null;
  if (!slot) {
    return { ok: false, error: "Add-on 'slot' must be 'playground-pack' or 'top-view'." };
  }

  const description = typeof obj.description === "string" ? obj.description.trim() : "";
  if (description.length < 4 || description.length > 280) {
    return { ok: false, error: "Add-on 'description' must be 4–280 characters." };
  }

  const version =
    typeof obj.version === "string" && obj.version.trim() ? obj.version.trim() : "1.0.0";
  const enabled = typeof obj.enabled === "boolean" ? obj.enabled : true;

  let embedUrl: string | undefined;
  if (typeof obj.embedUrl === "string" && obj.embedUrl.trim()) {
    const raw = obj.embedUrl.trim();
    if (!/^https?:\/\//i.test(raw)) {
      return { ok: false, error: "embedUrl must start with http:// or https://." };
    }
    embedUrl = raw;
  }

  if (slot === "top-view" && !embedUrl) {
    return { ok: false, error: "Top-view add-ons require a valid http(s) embedUrl." };
  }

  const tracks = Array.isArray(obj.tracks) ? (obj.tracks as CodeCrafterTrack[]) : undefined;
  const composioActions = Array.isArray(obj.composioActions)
    ? (obj.composioActions as ComposioActionSpec[])
    : undefined;
  const gitTricks = Array.isArray(obj.gitTricks) ? (obj.gitTricks as GitTrickItem[]) : undefined;

  if (
    slot === "playground-pack" &&
    (!tracks || tracks.length === 0) &&
    (!composioActions || composioActions.length === 0) &&
    (!gitTricks || gitTricks.length === 0)
  ) {
    return {
      ok: false,
      error: "Playground-pack add-ons must include at least one track, composioAction, or gitTrick.",
    };
  }

  return {
    ok: true,
    manifest: {
      id,
      name,
      version,
      slot,
      description,
      enabled,
      embedUrl,
      tracks,
      composioActions,
      gitTricks,
    },
  };
}

export function mergePlaygroundAddons(params: {
  baseTracks: CodeCrafterTrack[];
  baseActions: ComposioActionSpec[];
  baseTricks: GitTrickItem[];
  addons: AddonManifest[];
}): {
  tracks: CodeCrafterTrack[];
  actions: ComposioActionSpec[];
  tricks: GitTrickItem[];
} {
  const tracks = [...params.baseTracks];
  const actions = [...params.baseActions];
  const tricks = [...params.baseTricks];

  const trackIds = new Set(tracks.map((t) => t.id));
  const actionIds = new Set(actions.map((a) => a.id));
  const trickIds = new Set(tricks.map((g) => g.id));

  for (const addon of params.addons) {
    if (!addon.enabled || addon.slot !== "playground-pack") continue;
    for (const t of addon.tracks || []) {
      if (t?.id && !trackIds.has(t.id)) {
        trackIds.add(t.id);
        tracks.push(t);
      }
    }
    for (const a of addon.composioActions || []) {
      if (a?.id && !actionIds.has(a.id)) {
        actionIds.add(a.id);
        actions.push(a);
      }
    }
    for (const g of addon.gitTricks || []) {
      if (g?.id && !trickIds.has(g.id)) {
        trickIds.add(g.id);
        tricks.push(g);
      }
    }
  }

  return { tracks, actions, tricks };
}

export function getEnabledTopViewAddons(addons: AddonManifest[]): AddonManifest[] {
  return addons.filter((a) => a.enabled && a.slot === "top-view" && Boolean(a.embedUrl));
}
