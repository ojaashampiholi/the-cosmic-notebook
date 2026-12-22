import assert from "node:assert/strict";
import test from "node:test";
import { BASE, compileStats, makeRequest, verifyStatsAccess } from "./refresh-reader-stats.mjs";

const article = BASE + "posts/first-note/";
const archive = BASE + "archives/";
const now = new Date("2026-12-18T00:17:00Z");
const start = "2026-12-16";
const allowedPaths = new Set([BASE, archive, article]);
const hit = (path_id, path, count, event = false) => ({ path_id, path, count, event });

test("separates the completed UTC day and overall counts, paginates, and hides low-volume countries", async () => {
  const request = async (endpoint, params) => {
    if (endpoint === "locations") {
      assert.equal(params.end, "2026-12-17T23:59:59.999Z");
      assert.equal(params.start, "2026-12-16T00:00:00.000Z");
      return { more: false, stats: [{ id: "IN", count: 8 }, { id: "CA", count: 2 }, { id: "GB", count: 3 }] };
    }
    assert.equal(params.end, "2026-12-17T23:59:59.999Z");
    if (params.start === "2026-12-17T00:00:00Z") return { more: false, hits: [hit(1, BASE, 3)] };
    if (params.exclude_paths) {
      assert.equal(params.exclude_paths, "1,2,4,5");
      return { more: false, hits: [hit(3, article, 7)] };
    }
    return { more: true, hits: [hit(1, BASE, 11), hit(2, archive, 4), hit(4, "/other/", 99), hit(5, article, 88, true)] };
  };
  const stats = await compileStats({ request, startedOn: start, now, allowedPaths });
  assert.deepEqual(stats.pages, { [BASE]: { all: 11, daily: 3 }, [archive]: { all: 4, daily: 0 }, [article]: { all: 7, daily: 0 } });
  assert.equal(stats.reportDate, "2026-12-17");
  assert.deepEqual(stats.geography, { through: "2026-12-17", countries: [{ code: "IN", count: 8 }], other: 5 });
});

test("publishes no report until the first UTC day has ended", async () => {
  const request = async (endpoint) => {
    assert.fail(`unexpected pre-launch API request: ${endpoint}`);
  };
  const stats = await compileStats({ request, startedOn: "2026-12-18", now, allowedPaths });
  assert.equal(stats.reportDate, null);
  assert.deepEqual(stats.pages[article], { all: 0, daily: 0 });
  assert.deepEqual(stats.geography.countries, []);
});

test("malformed or failed data is not published as zero", async () => {
  await assert.rejects(compileStats({ request: async () => ({ fail: true }), startedOn: start, now, allowedPaths }), /Invalid GoatCounter/);
  const request = makeRequest("sample-secret", async (url, options) => {
    assert.equal(url.hostname, "cosmic-notebook.goatcounter.com");
    assert.equal(options.redirect, "error");
    return { ok: false, status: 403 };
  });
  await assert.rejects(request("hits", {}), /403/);
});

test("preflight reads page and country stats on launch day without writing anything", async () => {
  const calls = [];
  await verifyStatsAccess(async (endpoint, params) => {
    calls.push(endpoint);
    assert.deepEqual(params, { start: "2026-12-17T00:00:00.000Z", end: "2026-12-17T23:59:59.999Z", limit: 1 });
    return endpoint === "hits" ? { hits: null, total: 0, more: false } : { stats: null, more: false };
  }, now);
  assert.deepEqual(calls, ["hits", "locations"]);
});

test("preflight rejects unauthorized keys and malformed stats", async () => {
  const denied = makeRequest("not-a-key", async () => ({ ok: false, status: 403 }));
  await assert.rejects(verifyStatsAccess(denied, now), /403/);
  await assert.rejects(verifyStatsAccess(async () => ({ hits: [], more: false }), now), /country stats/);
});
