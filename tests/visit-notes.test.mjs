import assert from "node:assert/strict";
import test from "node:test";
import { trackVisit, VISIT_GAP_MS } from "../src/lib/visit-notes.mjs";

test("first visit establishes a baseline, then a returning visit detects new IDs", () => {
  const first = trackVisit(undefined, ["old"], 0);
  assert.deepEqual(first.newIds, []);
  const returned = trackVisit(first.state, ["today", "old", "backdated"], VISIT_GAP_MS);
  assert.deepEqual(returned.newIds, ["today", "backdated"]);
  const reload = trackVisit(returned.state, ["today", "old", "backdated"], VISIT_GAP_MS + 1);
  assert.deepEqual(reload.newIds, returned.newIds);
  const later = trackVisit(reload.state, ["today", "backdated", "old"], 2 * VISIT_GAP_MS + 1);
  assert.deepEqual(later.newIds, []);
});

test("new notes arriving during an existing visit keep the previous baseline", () => {
  const first = trackVisit(null, ["old"], 0);
  const reload = trackVisit(first.state, ["new", "old"], 1000);
  assert.deepEqual(reload.newIds, ["new"]);
  const rollback = trackVisit(reload.state, ["old"], 2000);
  assert.deepEqual(rollback.newIds, []);
  assert.deepEqual(trackVisit(rollback.state, ["new", "old"], VISIT_GAP_MS + 2000).newIds, []);
});

test("corrupt or clock-skewed state never claims that the whole archive is new", () => {
  for (const state of [undefined, {}, { lastOpened: 5, baseline: [], known: [] }, { lastOpened: 1, baseline: [null], known: [] }]) {
    assert.deepEqual(trackVisit(state, ["old"], 2).newIds, []);
  }
});
