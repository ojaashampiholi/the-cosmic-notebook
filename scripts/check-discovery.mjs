/**
 * Checks sitemap lastmod coverage, the RSS feed, head discovery links,
 * and the IndexNow URL selector. Pass --dist after `astro build`.
 */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import {
  absoluteUrl,
  lastmodForUrl,
  loadIndexNowKey,
  loadNotes,
  loadGuideSlugs,
  topicSlug,
  urlsForChanges,
} from "./discovery.mjs";

const root = process.cwd();
const notes = loadNotes(root);

function assertIncludes(list, value) {
  assert.ok(list.includes(value), `missing ${value}`);
}

function assertOmits(list, value) {
  assert.ok(!list.includes(value), `unexpected ${value}`);
}

function testTopicSlugs() {
  const cases = {
    "Stars & Stellar Evolution": "stars-and-stellar-evolution",
    "Cosmology & Early Universe": "cosmology-and-early-universe",
    "Galaxies & Galactic Evolution": "galaxies-and-galactic-evolution",
    "Solar System & Planetary Science": "solar-system-and-planetary-science",
    "Gravity & Fundamental Physics": "gravity-and-fundamental-physics",
    "Astrobiology & Habitability": "astrobiology-and-habitability",
    "Sun & Space Weather": "sun-and-space-weather",
    "Telescopes & Observatories": "telescopes-and-observatories",
    "Black Holes": "black-holes",
    "Planet Formation": "planet-formation",
    Exoplanets: "exoplanets",
  };

  for (const [topic, slug] of Object.entries(cases)) {
    assert.equal(topicSlug(topic), slug);
  }
}

function testUrlSelection() {
  const sample = [
    {
      id: "new-note",
      date: "2026-10-04",
      topics: ["Black Holes"],
      title: "New",
      image: { src: "images/notes/new.jpg" },
    },
    {
      id: "old-note",
      date: "2026-09-01",
      topics: ["Exoplanets"],
      title: "Old",
      image: null,
    },
  ];

  const added = urlsForChanges(
    [{ status: "A", path: "src/content/posts/new-note.json" }],
    sample
  );
  assertIncludes(added, absoluteUrl("/posts/new-note/"));
  assertIncludes(added, absoluteUrl("/"));
  assertIncludes(added, absoluteUrl("/archives/"));
  assertIncludes(added, absoluteUrl("/topics/"));
  assertIncludes(added, absoluteUrl("/topics/black-holes/"));
  assertIncludes(added, absoluteUrl("/rss.xml"));
  assertIncludes(added, absoluteUrl("/llms.txt"));
  assertIncludes(added, absoluteUrl("/sitemap-index.xml"));
  assertIncludes(added, absoluteUrl("/sitemap.xml"));
  assertOmits(added, absoluteUrl("/posts/old-note/"));
  assertOmits(added, absoluteUrl("/about/"));
  assertOmits(added, absoluteUrl("/topics/exoplanets/"));

  const many = Array.from({length: 61}, (_, i) => ({id: `note-${i}`, date:"2026-12-22", topics:[]}));
  const archive = urlsForChanges([{status:"M",path:"src/pages/archives.astro"}],many);
  assertIncludes(archive,absoluteUrl("/archives/2/"));
  assertIncludes(archive,absoluteUrl("/archives/3/"));
  assertOmits(archive,absoluteUrl("/archives/4/"));

  const about = urlsForChanges(
    [{ status: "M", path: "src/pages/about.astro" }],
    sample
  );
  assertIncludes(about, absoluteUrl("/about/"));
  assertIncludes(about, absoluteUrl("/sitemap-index.xml"));
  assertOmits(about, absoluteUrl("/posts/new-note/"));

  const layout = urlsForChanges(
    [{ status: "M", path: "src/layouts/BaseLayout.astro" }],
    sample
  );
  assertIncludes(layout, absoluteUrl("/posts/old-note/"));
  assertIncludes(layout, absoluteUrl("/posts/new-note/"));
  assertIncludes(layout, absoluteUrl("/about/"));
  assertIncludes(layout, absoluteUrl("/rss.xml"));

  assert.deepEqual(
    urlsForChanges([{ status: "M", path: "README.md" }], sample),
    []
  );

  const deleted = urlsForChanges(
    [{ status: "D", path: "src/content/posts/gone.json" }],
    sample,
    () => ({ topic: "Sun & Space Weather" })
  );
  assertIncludes(deleted, absoluteUrl("/posts/gone/"));
  assertIncludes(deleted, absoluteUrl("/topics/sun-and-space-weather/"));

  const image = urlsForChanges(
    [{ status: "M", path: "public/images/notes/new.jpg" }],
    sample
  );
  assertIncludes(image, absoluteUrl("/posts/new-note/"));
  assertOmits(image, absoluteUrl("/posts/old-note/"));

  const renamed = urlsForChanges(
    [
      {
        status: "R",
        oldPath: "src/content/posts/old-note.json",
        path: "src/content/posts/new-note.json",
      },
    ],
    sample,
    () => ({ topic: "Exoplanets" })
  );
  assertIncludes(renamed, absoluteUrl("/posts/new-note/"));
  assertIncludes(renamed, absoluteUrl("/posts/old-note/"));
  assertIncludes(renamed, absoluteUrl("/topics/black-holes/"));
  assertIncludes(renamed, absoluteUrl("/topics/exoplanets/"));
}

function testLastmod() {
  assert.ok(notes.length > 0, "expected published notes");

  const newest = notes
    .map((note) => note.date)
    .filter(Boolean)
    .sort()
    .at(-1);

  assert.equal(lastmodForUrl(absoluteUrl("/"), notes), newest);
  assert.equal(lastmodForUrl(absoluteUrl("/archives/"), notes), newest);
  assert.equal(lastmodForUrl(absoluteUrl("/topics/"), notes), newest);
  assert.equal(lastmodForUrl(absoluteUrl("/rss.xml"), notes), newest);
  assert.equal(lastmodForUrl(absoluteUrl("/about/"), notes), undefined);
  const updatedNote = { id: "updated-note", date: "2025-04-12", updated: "2025-06-04" };
  assert.equal(lastmodForUrl(absoluteUrl("/posts/updated-note/"), [updatedNote]), "2025-06-04");
  assert.equal(lastmodForUrl(absoluteUrl("/"), [updatedNote]), "2025-04-12");

  for (const note of notes) {
    assert.ok(note.date, `${note.id} is missing a YYYY-MM-DD date`);
    assert.equal(
      lastmodForUrl(absoluteUrl(`/posts/${note.id}/`), notes),
      note.updated ?? note.date
    );
  }

  const topicDates = new Map();

  for (const note of notes) {
    for (const topic of note.topics) {
      const slug = topicSlug(topic);
      const current = topicDates.get(slug);
      if (!current || note.date > current) {
        topicDates.set(slug, note.date);
      }
    }
  }

  for (const [slug, date] of topicDates) {
    assert.equal(
      lastmodForUrl(absoluteUrl(`/topics/${slug}/`), notes),
      date,
      slug
    );
  }
}

function walk(directory) {
  const files = [];

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else {
      files.push(fullPath);
    }
  }

  return files;
}

function parseUrlset(xml) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => ({
    loc: match[1].match(/<loc>([^<]+)<\/loc>/)?.[1],
    lastmod: match[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
  }));
}

function testDist() {
  const dist = path.join(root, "dist");
  const searchIndex = JSON.parse(readFileSync(path.join(dist, "pagefind/pagefind-entry.json"), "utf8"));
  assert.equal(searchIndex.languages?.en?.page_count, notes.length, "search must index exactly the published notes");
  const searchHtml = readFileSync(path.join(dist, "search/index.html"), "utf8");
  assert.match(searchHtml, /<meta name="robots" content="noindex, follow"/);

  const indexXml = readFileSync(path.join(dist, "sitemap-index.xml"), "utf8");
  const aliasXml = readFileSync(path.join(dist, "sitemap.xml"), "utf8");
  assert.equal(aliasXml, indexXml);
  assert.match(indexXml, /<lastmod>\d{4}-\d{2}-\d{2}/);

  const childFiles = readdirSync(dist).filter(
    (name) => /^sitemap-\d+\.xml$/.test(name)
  );
  assert.ok(childFiles.length > 0, "expected a child sitemap");

  const entries = childFiles.flatMap((name) =>
    parseUrlset(readFileSync(path.join(dist, name), "utf8"))
  );
  const locs = entries.map((entry) => entry.loc);
  assert.equal(new Set(locs).size, locs.length, "duplicate sitemap URLs");
  assertOmits(locs, absoluteUrl("/search/"));

  for (const entry of entries) {
    assert.ok(entry.loc, "sitemap entry missing loc");
    assert.ok(
      !/\/catalog\//.test(entry.loc),
      `internal filter catalogue should not be in the sitemap: ${entry.loc}`
    );

    const expected = lastmodForUrl(entry.loc, notes);
    const isTopicPage = /\/topics\/[^/]+\/$/.test(entry.loc);
    const isNotePage = /\/posts\/[^/]+\/$/.test(entry.loc);

    if (isTopicPage || isNotePage) {
      assert.ok(expected, `no lastmod source for ${entry.loc}`);
    }

    if (expected) {
      assert.ok(
        entry.lastmod?.startsWith(expected),
        `${entry.loc} lastmod ${entry.lastmod} should start with ${expected}`
      );
    } else {
      assert.equal(
        entry.lastmod,
        undefined,
        `${entry.loc} should omit lastmod`
      );
    }
  }

  for (const note of notes) {
    assertIncludes(locs, absoluteUrl(`/posts/${note.id}/`));
  }

  assertIncludes(locs, absoluteUrl("/"));
  assertIncludes(locs, absoluteUrl("/about/"));
  assertIncludes(locs, absoluteUrl("/archives/"));
  for (let page = 2; page <= Math.ceil(notes.length / 30); page++) assertIncludes(locs, absoluteUrl(`/archives/${page}/`));
  const allArchiveLinks = [];
  for (let page = 1; page <= Math.ceil(notes.length / 30); page++) {
    const route = page === 1 ? "/archives/" : `/archives/${page}/`;
    const file = path.join(dist, route.replace(/^\//, ""), "index.html");
    const html = readFileSync(file, "utf8");
    assert.match(html, /<html[^>]*lang="en"/, route);
    assert.ok(html.includes(`rel="canonical" href="${absoluteUrl(route)}"`), route);
    const links = [...html.matchAll(/class="notebook-list-row" href="([^"]+)"/g)].map(match => match[1]);
    assert.equal(links.length, Math.min(30, notes.length - (page-1)*30), route);
    allArchiveLinks.push(...links);
  }
  assert.equal(new Set(allArchiveLinks).size, notes.length);
  for (const note of notes) assertIncludes(allArchiveLinks, `/the-cosmic-notebook/posts/${note.id}/`);
  const home = readFileSync(path.join(dist, "index.html"), "utf8");
  assert.equal([...home.matchAll(/\bdata-post-card\b/g)].length, Math.min(9, notes.length-1));
  assertIncludes(locs, absoluteUrl("/topics/"));
  assertIncludes(locs, absoluteUrl("/rss.xml"));

  const titles = new Set();
  const descriptions = new Set();
  const index = readFileSync(path.join(dist, "guides/index.html"), "utf8");
  assertIncludes(locs, absoluteUrl("/guides/"));
  const slugs = loadGuideSlugs(root);
  assert.ok(slugs.length > 0, "expected evergreen guides");
  for (const slug of slugs) {
    const canonical = absoluteUrl(`/guides/${slug}/`);
    assertIncludes(locs, canonical);
    assert.ok(index.includes(`/guides/${slug}/`), slug);
    const html = readFileSync(path.join(dist, "guides", slug, "index.html"), "utf8");
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`), slug);
    assert.match(html, /<meta name="robots" content="index, follow/);
    assert.match(html, /<a rel="author" href="[^"]*\/about\/"[^>]*>Ojaas Hampiholi<\/a>/);
    const graph = JSON.parse(html.match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])["@graph"];
    const article = graph.find(node => node["@type"] === "Article");
    assert.equal(article.url, canonical);
    assert.equal(article.author.name, "Ojaas Hampiholi");
    assert.equal(article.author.url, absoluteUrl("/about/"));
    assert.ok(graph.some(node => node["@type"] === "Person" && node["@id"] === article.author["@id"]));
    assert.ok(!titles.has(article.headline) && !descriptions.has(article.description), slug);
    titles.add(article.headline);
    descriptions.add(article.description);
    const { notes: guideNotes, noteContexts = {} } = JSON.parse(readFileSync(path.join(root, "src/data/guides", slug + ".json"), "utf8"));
    for (const id of guideNotes) {
      assert.ok(html.includes(`/posts/${id}/`), `missing link from ${slug} to ${id}`);
      const article = readFileSync(path.join(dist, "posts", id, "index.html"), "utf8");
      assert.ok(article.includes(`/guides/${slug}/`), `missing backlink from ${id} to ${slug}`);
      assert.ok(noteContexts[id]?.trim(), `missing editorial context for ${slug} and ${id}`);
      assert.ok(html.includes(noteContexts[id]), `missing visible guide context ${id}`);
      assert.ok(article.includes(noteContexts[id]), `missing visible article context ${id}`);
    }
    const ping = urlsForChanges([{ status: "M", path: `src/data/guides/${slug}.json` }], notes);
    assertIncludes(ping, canonical);
    assertIncludes(ping, absoluteUrl("/guides/"));
    for (const id of guideNotes) assertIncludes(ping, absoluteUrl(`/posts/${id}/`));
  }

  // Search metadata: ensure overrides refer to real notes, every note remains
  // eligible, and the actual search result fields are distinct.
  const overrides = JSON.parse(readFileSync(path.join(root, "src/data/article-search-overrides.json"), "utf8"));
  const postTitles = new Set(), postDescriptions = new Set();
  for (const id of Object.keys(overrides)) assert.ok(notes.some(note => note.id === id), `unknown search override ${id}`);
  // Attribute escaping is context-specific (apostrophes can remain literal
  // inside a double-quoted attribute). Compare decoded DOM text.
  const decodeHtml = (text) => text.replace(/&#(x[0-9a-f]+|\d+);|&(amp|lt|gt|quot|apos);/gi, (_, numeric, named) => {
    if (numeric) return String.fromCodePoint(numeric.startsWith("x") ? parseInt(numeric.slice(1),16) : Number(numeric));
    return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }[named];
  });
  for (const note of notes) {
    const raw = JSON.parse(readFileSync(path.join(root, "src/content/posts", note.id + ".json"), "utf8"));
    const html = readFileSync(path.join(dist, "posts", note.id, "index.html"), "utf8");
    const title = raw.searchTitle || overrides[note.id]?.title || raw.title;
    const description = raw.searchDescription || overrides[note.id]?.description || raw.excerpt;
    assert.ok(title.trim() && description.trim(), note.id);
    assert.ok(!postTitles.has(title), `duplicate search title ${title}`);
    assert.ok(!postDescriptions.has(description), `duplicate search description ${note.id}`);
    postTitles.add(title);postDescriptions.add(description);
    const renderedTitle = html.match(/<title>(.*?)<\/title>/s)?.[1];
    assert.equal(decodeHtml(renderedTitle ?? ""), `${title} | The Cosmic Notebook`, `incorrect search title: ${note.id}`);
    const meta = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    assert.equal(decodeHtml(meta ?? ""), description, `incorrect search description: ${note.id}`);
    assert.match(html, /<meta name="robots" content="index, follow/);
  }
  assert.equal(postTitles.size, notes.length);

  const rss = readFileSync(path.join(dist, "rss.xml"), "utf8");
  assert.match(rss, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(
    rss,
    /<atom:link href="https:\/\/ojaashampiholi\.github\.io\/the-cosmic-notebook\/rss\.xml" rel="self" type="application\/rss\+xml"\/>/
  );
  assert.match(rss, /<language>en<\/language>/);
  assert.equal(rss.match(/<item>/g)?.length ?? 0, notes.length);

  for (const note of notes) {
    assert.ok(
      rss.includes(absoluteUrl(`/posts/${note.id}/`)),
      `RSS feed missing ${note.id}`
    );
  }

  const key = loadIndexNowKey(root);
  assert.equal(
    readFileSync(path.join(dist, `${key}.txt`), "utf8").trim(),
    key
  );
  assert.equal(
    readFileSync(path.join(root, "public", `${key}.txt`), "utf8").trim(),
    key
  );

  const robots = readFileSync(path.join(dist, "robots.txt"), "utf8");
  assert.match(
    robots,
    /Sitemap: https:\/\/ojaashampiholi\.github\.io\/the-cosmic-notebook\/sitemap-index\.xml/
  );
  assert.match(
    robots,
    /Sitemap: https:\/\/ojaashampiholi\.github\.io\/the-cosmic-notebook\/sitemap\.xml/
  );

  const htmlFiles = walk(dist).filter((file) => file.endsWith(".html"));
  let checkedPages = 0;

  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");

    if (/http-equiv=["']refresh["']/i.test(html)) {
      continue;
    }

    const relative = path.relative(dist, file);
    if (/^catalog\/(home|archive)\/index\.html$/.test(relative)) {
      assert.match(html, /<meta name="robots" content="noindex, follow"/, relative);
      assert.match(html, /<template data-catalogue data-pagefind-ignore/, relative);
      assert.equal([...html.matchAll(/\bdata-post-card\b/g)].length, notes.length, relative);
      continue;
    }
    checkedPages += 1;
    assert.match(html, /<html[^>]*lang="en"/, relative);

    const description = html.match(
      /<meta name="description" content="([^"]*)"/
    );
    assert.ok(description?.[1]?.trim(), `${relative} is missing a description`);
    assert.match(html, /rel="canonical"/, relative);
    assert.match(html, /rel="sitemap"/, relative);
    assert.match(html, /application\/rss\+xml/, relative);
    assert.ok(
      html.includes(absoluteUrl("/sitemap-index.xml")),
      `${relative} sitemap link`
    );
    assert.ok(html.includes(absoluteUrl("/rss.xml")), `${relative} RSS link`);
  }

  assert.ok(checkedPages > notes.length, "expected built HTML pages");
}

testTopicSlugs();
testUrlSelection();
testLastmod();

if (process.argv.includes("--dist")) {
  testDist();
}

console.log(
  `Discovery checks passed for ${notes.length} notes${
    process.argv.includes("--dist") ? " and the built site" : ""
  }.`
);
