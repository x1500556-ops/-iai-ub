import test from "node:test";
import assert from "node:assert/strict";
import {
  CODECRAFTER_TRACKS,
  COMPOSIO_ACTIONS,
  GIT_TRICKS,
} from "./codecrafter";
import {
  SAMPLE_ADDON_TEMPLATES,
  getEnabledTopViewAddons,
  mergePlaygroundAddons,
  validateAddonManifest,
} from "./addons";

test("validateAddonManifest rejects invalid or reserved add-on manifests", () => {
  const reserved = validateAddonManifest({
    id: "codecrafter",
    name: "Conflict",
    slot: "playground-pack",
    description: "Should fail",
    enabled: true,
    gitTricks: GIT_TRICKS,
  });
  assert.equal(reserved.ok, false);

  const emptyPack = validateAddonManifest({
    id: "empty-pack",
    name: "Empty Pack",
    slot: "playground-pack",
    description: "Has no modules inside",
    enabled: true,
  });
  assert.equal(emptyPack.ok, false);

  const valid = validateAddonManifest(SAMPLE_ADDON_TEMPLATES[0]);
  assert.equal(valid.ok, true);
});

test("mergePlaygroundAddons merges enabled playground packs without duplicating ids", () => {
  const merged = mergePlaygroundAddons({
    baseTracks: CODECRAFTER_TRACKS,
    baseActions: COMPOSIO_ACTIONS,
    baseTricks: GIT_TRICKS,
    addons: [
      SAMPLE_ADDON_TEMPLATES[0],
      { ...SAMPLE_ADDON_TEMPLATES[1], enabled: false },
    ],
  });

  assert.equal(merged.tracks.length, CODECRAFTER_TRACKS.length + 1);
  assert.equal(merged.actions.length, COMPOSIO_ACTIONS.length + 1);
  assert.equal(merged.tricks.length, GIT_TRICKS.length + 1);
  assert.ok(merged.tracks.some((t) => t.id === "sqlite"));
  assert.ok(!merged.actions.some((a) => a.id === "slack-digest"));
});

test("getEnabledTopViewAddons filters only enabled top-view add-ons with URLs", () => {
  const list = getEnabledTopViewAddons([
    SAMPLE_ADDON_TEMPLATES[0],
    {
      id: "custom-docs",
      name: "Docs View",
      version: "1.0.0",
      slot: "top-view",
      description: "Embedded docs view",
      enabled: true,
      embedUrl: "https://example.com/docs",
    },
    {
      id: "disabled-view",
      name: "Disabled View",
      version: "1.0.0",
      slot: "top-view",
      description: "Should stay hidden",
      enabled: false,
      embedUrl: "https://example.com/off",
    },
  ]);

  assert.equal(list.length, 1);
  assert.equal(list[0].id, "custom-docs");
});
