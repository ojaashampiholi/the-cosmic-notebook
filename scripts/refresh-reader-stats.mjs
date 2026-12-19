import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const BASE = "/the-cosmic-notebook/";
const DAY = 86_400_000;
const countryCodes = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
const validCode = (id) => /^[A-Z]{2}$/.test(id) && !!countryCodes.of(id) && id !== "ZZ";
const validCount = (n) => Number.isSafeInteger(n) && n >= 0;
const iso = (ms) => new Date(ms).toISOString();

// Probe a full historical UTC day without recording visits or publishing a report.
export async function verifyStatsAccess(request, now = new Date()) {
  const midnight = Date.parse(now.toISOString().slice(0, 10) + "T00:00:00Z");
  const params = { start: iso(midnight - DAY), end: iso(midnight - 1), limit: 1 };
  const pageData = await request("hits", params);
  if (!(Array.isArray(pageData.hits) || (pageData.hits === null && pageData.total === 0 && !pageData.more)) || typeof pageData.more !== "boolean") {
    throw new Error("GoatCounter page stats returned an unexpected response");
  }
  const countryData = await request("locations", params);
  if (!(Array.isArray(countryData.stats) || (countryData.stats === null && !countryData.more)) || typeof countryData.more !== "boolean") {
    throw new Error("GoatCounter country stats returned an unexpected response");
  }
}

export async function compileStats({ request, startedOn, now = new Date(), allowedPaths }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startedOn) || !Number.isFinite(Date.parse(startedOn))) throw new Error("Set GOATCOUNTER_START_DATE to YYYY-MM-DD");
  const day = now.toISOString().slice(0, 10);
  if (startedOn > day) throw new Error("Tracking start date is in the future");
  const start = startedOn + "T00:00:00Z";
  const boundary = Date.parse(day + "T00:00:00Z");
  const reportDate = iso(boundary - DAY).slice(0, 10);
  const hasReport = reportDate >= startedOn;
  const end = iso(boundary - 1);
  const loadHits = async (rangeStart) => {
    const result = new Map();
    const exclude = [];
    for (let page = 0; page < 100; page++) {
      const data = await request("hits", { start: rangeStart, end, limit: 100, ...(exclude.length ? { exclude_paths: exclude.join(",") } : {}) });
      if (!(Array.isArray(data.hits) || (data.hits === null && data.total === 0 && !data.more)) || typeof data.more !== "boolean") throw new Error("Invalid GoatCounter page data");
      for (const hit of data.hits ?? []) {
        if (!Number.isSafeInteger(hit.path_id)) throw new Error("Invalid GoatCounter path id");
        exclude.push(hit.path_id);
        if (hit.event || !allowedPaths.has(hit.path)) continue;
        if (!validCount(hit.count)) throw new Error("Invalid GoatCounter visit count");
        result.set(hit.path, hit.count);
      }
      if (!data.more) return result;
      if (!data.hits.length) throw new Error("GoatCounter pagination stopped early");
    }
    throw new Error("GoatCounter pagination limit exceeded");
  };
  // Both counters end at the same completed UTC day. Nothing from the
  // in-progress day is published, including on a manual refresh.
  const all = hasReport ? await loadHits(start) : new Map();
  const daily = hasReport ? await loadHits(reportDate + "T00:00:00Z") : new Map();
  const pages = Object.fromEntries([...allowedPaths].sort().map(path => [path, {
    all: all.get(path) ?? 0,
    daily: daily.get(path) ?? 0,
  }]));
  // Freeze the 30-day window between daily refreshes; never expose same-day geography.
  const geoEnd = boundary;
  const geoStart = Math.max(geoEnd - 30 * DAY, Date.parse(start));
  const countryCounts = new Map();
  let other = 0;
  if (geoEnd > geoStart) {
    for (let offset = 0; offset < 500; offset += 100) {
      const data = await request("locations", { start: iso(geoStart), end: iso(geoEnd - 1), limit: 100, offset });
      if (!(Array.isArray(data.stats) || (data.stats === null && !data.more)) || typeof data.more !== "boolean") throw new Error("Invalid GoatCounter country data");
      for (const row of data.stats ?? []) {
        if (!validCount(row.count)) throw new Error("Invalid GoatCounter country count");
        const id = String(row.id ?? "").toUpperCase();
        if (validCode(id)) countryCounts.set(id, (countryCounts.get(id) ?? 0) + row.count);
        else other += row.count;
      }
      if (!data.more) break;
      if (!data.stats.length || offset === 400) throw new Error("Incomplete GoatCounter country data");
    }
  }
  const countries = [];
  for (const [code, count] of countryCounts) {
    if (count < 5) other += count;
    else countries.push({ code, count });
  }
  countries.sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));
  return { version: 2, generatedAt: now.toISOString(), startedOn, reportDate: hasReport ? reportDate : null, pages, geography: { through: iso(geoEnd - DAY).slice(0, 10), countries, ...(other >= 5 ? { other } : {}) } };
}

export function makeRequest(token, fetcher = fetch) {
  return async (type, params) => {
    const url = new URL(`https://cosmic-notebook.goatcounter.com/api/v0/stats/${type}`);
    url.search = new URLSearchParams(params);
    const response = await fetcher(url, { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, redirect: "error", signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`GoatCounter ${type} returned ${response.status}`);
    // Provider permits four requests per second. Leave headroom when paginating.
    await new Promise(resolve => setTimeout(resolve, 300));
    return response.json();
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { readFile } = await import("node:fs/promises");
  const token = process.env.GOATCOUNTER_STATS_TOKEN;
  if (!token) throw new Error("GOATCOUNTER_STATS_TOKEN is missing");
  const request = makeRequest(token);
  if (process.argv.includes("--check-access")) {
    await verifyStatsAccess(request);
    console.log("GoatCounter read access verified for page and country stats.");
  } else {
    const sitemap = await readFile("dist/sitemap-0.xml", "utf8");
    const candidates = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
    const allowedPaths = new Set(candidates.filter(path => path === BASE || path === BASE + "archives/" || path.startsWith(BASE + "posts/") || (path.startsWith(BASE + "guides/") && path !== BASE + "guides/")));
    if (!allowedPaths.has(BASE) || !allowedPaths.has(BASE + "archives/") || allowedPaths.size < 3) throw new Error("Cannot determine published Notebook routes");
    const result = await compileStats({ request, startedOn: process.env.GOATCOUNTER_START_DATE, allowedPaths });
    await writeFile("dist/reader-stats.json", JSON.stringify(result) + "\n");
  }
}
