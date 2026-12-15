import assert from "node:assert/strict";
import test from "node:test";
import { BASE, compileStats, makeRequest } from "./refresh-reader-stats.mjs";

const article = BASE + "posts/first-note/";
const archive = BASE + "archives/";
const now = new Date("2026-12-18T00:17:00Z");
const start = "2026-12-16";
const allowedPaths = new Set([BASE, archive, article]);
const hit = (path_id, path, count, event = false) => ({ path_id, path, count, event });

test("separates UTC today and lifetime, paginates, and hides low-volume countries", async () => {
  const request = async (endpoint, params) => {
    if (endpoint === "locations") {
      assert.equal(params.end, "2026-12-17T23:59:59.999Z");
      assert.equal(params.start, "2026-12-16T00:00:00.000Z");
      return { more: false, stats: [{ id: "IN", count: 8 }, { id: "CA", count: 2 }, { id: "GB", count: 3 }] };
    }
    if (params.start === "2026-12-18T00:00:00Z") return { more: false, hits: [hit(1, BASE, 3)] };
    if (params.exclude_paths) {
      assert.equal(params.exclude_paths, "1,2,4,5");
      return { more: false, hits: [hit(3, article, 7)] };
    }
    return { more: true, hits: [hit(1, BASE, 11), hit(2, archive, 4), hit(4, "/other/", 99), hit(5, article, 88, true)] };
  };
  const stats = await compileStats({ request, startedOn: start, now, allowedPaths });
  assert.deepEqual(stats.pages, { [BASE]: { all: 11, today: 3 }, [archive]: { all: 4, today: 0 }, [article]: { all: 7, today: 0 } });
  assert.deepEqual(stats.geography, { through: "2026-12-17", countries: [{ code: "IN", count: 8 }], other: 5 });
});

test("true zero after midnight and no public locations on the launch day", async () => {
  const request = async (endpoint) => {
    assert.equal(endpoint, "hits");
    return { more: false, total: 0, hits: null };
  };
  const stats = await compileStats({ request, startedOn: "2026-12-18", now, allowedPaths });
  assert.equal(stats.today, "2026-12-18");
  assert.deepEqual(stats.pages[article], { all: 0, today: 0 });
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
