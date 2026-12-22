import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dailyCuriosityFact } from "../src/lib/curiosity-facts.ts";
import { parseTopics } from "../src/lib/posts.ts";
import facts from "../src/data/curiosity-facts.json" with { type: "json" };

const posts = readdirSync(new URL("../src/content/posts/", import.meta.url))
  .filter(name => name.endsWith(".json"))
  .map(name => ({
    id: name.slice(0, -5),
    data: JSON.parse(readFileSync(new URL(`../src/content/posts/${name}`,import.meta.url)))
  }));
const fixtureDay = new Date("2026-12-22T10:00:00Z");

test("curated facts reference existing posts and cited, valid source indexes", () => {
  const ids = new Set();
  for (const fact of facts) {
    assert.ok(!ids.has(fact.slug), `duplicate fact: ${fact.slug}`);
    ids.add(fact.slug);
    const post = posts.find(note => note.id === fact.slug);
    assert.ok(post, `unknown source note: ${fact.slug}`);
    assert.ok(fact.text.trim(), `empty fact: ${fact.slug}`);
    const source=post.data.sources[fact.sourceIndex ?? 0];
    assert.match(source?.url ?? "", /^https:\/\//, `invalid cited source: ${fact.slug}`);
  }
});

test("daily selection is consistent during a day, avoids the current note, and matches the topic", () => {
  for(const post of posts) {
    const primary = parseTopics(post.data.topic)[0];
    const pool = facts.filter(fact=>fact.slug!==post.id && parseTopics(posts.find(n=>n.id===fact.slug).data.topic).includes(primary));
    const a=dailyCuriosityFact(post,posts,[],fixtureDay);
    const b=dailyCuriosityFact(post,posts,[],new Date("2026-12-22T17:00:00Z"));
    const tomorrow=dailyCuriosityFact(post,posts,[],new Date("2026-12-23T10:00:00Z"));
    // A new, not-yet-curated topic should show no false/mismatched fact.
    if(!a) {
      assert.equal(pool.length,0);
      continue;
    }
    assert.equal(a.note.id,b.note.id);
    assert.notEqual(a.note.id,post.id);
    assert.ok(parseTopics(a.note.data.topic).some(topic=>parseTopics(post.data.topic).includes(topic)));
    if (pool.length>1) assert.notEqual(a.note.id,tomorrow.note.id,`rotation: ${post.id}`);
  }
});
