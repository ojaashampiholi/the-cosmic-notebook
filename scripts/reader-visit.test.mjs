import assert from "node:assert/strict";
import test from "node:test";
import { recordReaderVisit } from "../public/reader-visit.mjs";

const home = "https://ojaashampiholi.github.io/the-cosmic-notebook/";
function arrange(url, visibility = "visible") {
  const requests = [];
  const storage = new Map();
  let callback;
  const win = {
    location: new URL(url), navigator: { webdriver: false },
    localStorage: { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v), removeItem: k => storage.delete(k) },
    fetch: async (...args) => { requests.push(args); },
  };
  win.top = win;
  const doc = {
    visibilityState: visibility,
    addEventListener: (_name, fn) => { callback = fn; },
    removeEventListener: () => {},
  };
  return { win, doc, requests, storage, visibility: () => callback?.() };
}

test("sends only the canonical path and a cache buster, never URL or referrer details", () => {
  const { win, doc, requests } = arrange(home + "archives/?page=3&utm_source=dummy&test=not-a-secret#anchor");
  recordReaderVisit(win, doc, "/the-cosmic-notebook/archives/");
  assert.equal(requests.length, 1);
  const [target, opts] = requests[0];
  const url = new URL(target);
  assert.equal(url.origin + url.pathname, "https://cosmic-notebook.goatcounter.com/count");
  assert.equal(url.searchParams.get("p"), "/the-cosmic-notebook/archives/");
  assert.deepEqual([...url.searchParams.keys()], ["p", "rnd"]);
  assert.equal(opts.referrerPolicy, "no-referrer");
  assert.equal(opts.credentials, "omit");
});

test("skips previews, mismatched paths, opted-out browsers, frames, and WebDriver", () => {
  const preview = arrange("http://localhost:4321/the-cosmic-notebook/");
  recordReaderVisit(preview.win, preview.doc, "/the-cosmic-notebook/");
  assert.equal(preview.requests.length, 0);
  const c = arrange(home);
  recordReaderVisit(c.win, c.doc, "/the-cosmic-notebook/archives/");
  c.win.top = {};
  recordReaderVisit(c.win, c.doc, "/the-cosmic-notebook/");
  c.win.top = c.win;
  c.win.navigator.webdriver = true;
  recordReaderVisit(c.win, c.doc, "/the-cosmic-notebook/");
  c.win.navigator.webdriver = false;
  c.storage.set("skipgc", "t");
  recordReaderVisit(c.win, c.doc, "/the-cosmic-notebook/");
  assert.equal(c.requests.length, 0);
});

test("counts a hidden tab only once when visible", () => {
  const c = arrange(home, "hidden");
  recordReaderVisit(c.win, c.doc, "/the-cosmic-notebook/");
  c.visibility();
  assert.equal(c.requests.length, 0);
  c.doc.visibilityState = "visible";
  c.visibility();
  c.visibility();
  assert.equal(c.requests.length, 1);
});
