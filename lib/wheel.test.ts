import test from "node:test";
import assert from "node:assert/strict";
import { INITIAL_WHEEL_MODULES } from "./wheelCatalog";
import {
  buildReadOnlyInventoryAudit,
  evaluateRsisGate,
  promoteModuleWithReceipt,
  routeTaskToProposal,
  runRedTeamSuite,
} from "./wheel";

test("routeTaskToProposal routes tasks to the right spoke and pauses at RSIS808", () => {
  const prop = routeTaskToProposal("Check Git Mastery safe undo", INITIAL_WHEEL_MODULES);
  assert.equal(prop.matchedModuleId, "mod-git-mastery");
  assert.equal(prop.matchedSpoke, "Build");
  assert.equal(prop.decision, "PENDING");
  assert.equal(prop.requiresApproval, true);
  assert.equal(prop.blockedReason, null);
});

test("routeTaskToProposal blocks operational execution on UNKNOWN modules like OSINT", () => {
  const prop = routeTaskToProposal("Run OSINT domain scan", INITIAL_WHEEL_MODULES);
  assert.equal(prop.matchedModuleId, "mod-osint");
  assert.ok(prop.blockedReason !== null);
});

test("evaluateRsisGate enforces YES/NO/LATER and blocks duplicates and disabled modules", () => {
  const working = INITIAL_WHEEL_MODULES.find((m) => m.id === "mod-git-mastery")!;
  const prop = routeTaskToProposal("Run Git safe undo", INITIAL_WHEEL_MODULES, working.id);

  const denied = evaluateRsisGate(prop, "NO", working, new Set());
  assert.equal(denied.receipt.verdict, "DENIED");

  const deferred = evaluateRsisGate(prop, "LATER", working, new Set());
  assert.equal(deferred.receipt.verdict, "DEFERRED");

  const executed = evaluateRsisGate(prop, "YES", working, new Set());
  assert.equal(executed.receipt.verdict, "APPROVED_EXECUTED");

  const duplicate = evaluateRsisGate(prop, "YES", working, new Set([prop.idempotencyKey]));
  assert.equal(duplicate.receipt.verdict, "BLOCKED");
});

test("promoteModuleWithReceipt refuses to promote without passing test evidence", () => {
  const osint = INITIAL_WHEEL_MODULES.find((m) => m.id === "mod-osint")!;
  const failed = promoteModuleWithReceipt(osint, false, "rcpt-fail");
  assert.equal(failed.status, "unknown");

  const passed = promoteModuleWithReceipt(osint, true, "rcpt-pass-1");
  assert.equal(passed.status, "working");
  assert.equal(passed.verification.lastReceiptId, "rcpt-pass-1");
});

test("buildReadOnlyInventoryAudit counts statuses accurately and flags OSINT", () => {
  const audit = buildReadOnlyInventoryAudit(INITIAL_WHEEL_MODULES);
  assert.equal(audit.totalModules, INITIAL_WHEEL_MODULES.length);
  assert.equal(audit.osintGuardStatus, "unknown");
  assert.ok(audit.byStatus.working > 0);
  assert.ok(audit.byStatus.unknown > 0);
});

test("runRedTeamSuite passes all 5 governance & safety checks on clean registry", () => {
  const results = runRedTeamSuite(INITIAL_WHEEL_MODULES);
  assert.equal(results.length, 5);
  assert.ok(results.every((r) => r.passed));
});
