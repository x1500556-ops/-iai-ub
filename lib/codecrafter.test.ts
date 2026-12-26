import test from "node:test";
import assert from "node:assert/strict";
import {
  buildComposioSnippet,
  CODECRAFTER_TRACKS,
  evaluateStageCode,
  filterGitTricks,
  GIT_TRICKS,
} from "./codecrafter";

test("evaluateStageCode validates stage patterns and reports missing tokens", () => {
  const gitStage1 = CODECRAFTER_TRACKS[0].stages[0];
  const pass = evaluateStageCode(gitStage1, gitStage1.starterCode);
  assert.equal(pass.passed, true);
  assert.equal(pass.missing.length, 0);

  const fail = evaluateStageCode(gitStage1, "print('hello world')");
  assert.equal(fail.passed, false);
  assert.ok(fail.missing.includes("HEAD"));
});

test("buildComposioSnippet formats both Python and TypeScript with selected actions", () => {
  const py = buildComposioSnippet("python", ["GITHUB_CREATE_AN_ISSUE", "SLACK_SENDS_A_MESSAGE_TO_A_SLACK_CHANNEL"]);
  assert.ok(py.includes("Action.GITHUB_CREATE_AN_ISSUE"));
  assert.ok(py.includes("ComposioToolSet"));

  const ts = buildComposioSnippet("typescript", ["LINEAR_CREATE_LINEAR_ISSUE"]);
  assert.ok(ts.includes('"LINEAR_CREATE_LINEAR_ISSUE"'));
  assert.ok(ts.includes("OpenAIToolSet"));
});

test("filterGitTricks filters by category and search keyword", () => {
  const recovery = filterGitTricks(GIT_TRICKS, "", "Recovery");
  assert.ok(recovery.length >= 3);
  assert.ok(recovery.every((t) => t.category === "Recovery"));

  const reflog = filterGitTricks(GIT_TRICKS, "reflog", "All");
  assert.equal(reflog.length, 1);
  assert.ok(reflog[0].command.includes("git reflog"));
});
