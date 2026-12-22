import test from "node:test";
import assert from "node:assert/strict";
import { splitEvidenceSummary } from "../src/lib/markdown.ts";

test("preserves existing measured versus inferred labels and unrelated prose", () => {
  const source = "## What we know\n\nIntro.\n\n**Measured:** A signal.\n\n**Inferred:** A companion.\n\nCaveat.";
  const result = splitEvidenceSummary(source);
  assert.deepEqual(result.evidenceBlocks, ["**Measured:** A signal.", "**Inferred:** A companion."]);
  assert.match(result.displayMarkdown, /Intro\./);
  assert.match(result.displayMarkdown, /Caveat\./);
  assert.doesNotMatch(result.displayMarkdown, /A signal|A companion/);
});

test("modelled and not established remain exactly as the author wrote them", () => {
  const source = "**Modelled:** 300 million years.\n\n**Not established:** Venus actually supported life.";
  assert.deepEqual(splitEvidenceSummary(source), {
    evidenceBlocks: ["**Modelled:** 300 million years.", "**Not established:** Venus actually supported life."],
    displayMarkdown: "",
  });
});

test("supports observed and US spelling, colon outside bold, and more than two labels", () => {
  const source = "**Observed**: An orbit.\n\n**Modeled:** A possibility.\n\n**Inferred:** A mass.\n\n**Not established:** A physical mechanism.";
  assert.equal(splitEvidenceSummary(source).evidenceBlocks.length, 4);
});

test("single or repeated same-category labels stay inline; no fabricated comparison", () => {
  for (const source of [
    "**Measured:** A signal.",
    "**Modeled:** First check.\n\n**Modelled:** Second check.",
    "**Measured:** A.\n\n**Measured:** B.",
  ]) assert.deepEqual(splitEvidenceSummary(source), { evidenceBlocks: [], displayMarkdown: source });
});

test("leaves blockquote, fenced code, inline labels and similar headings unmodified", () => {
  const source = '> **Measured:** Quoted.\n\n' +
    '```md\n**Measured:** Example.\n\n**Inferred:** Example.\n```\n\n' +
    'Prose **Inferred:** inline.\n\n**Modelled findings:** not a recognized label.';
  assert.deepEqual(splitEvidenceSummary(source), { evidenceBlocks: [], displayMarkdown: source });
});
