import { marked } from "marked";

marked.setOptions({
  gfm: true,
  breaks: false,
});

export function renderMarkdown(source: string) {
  return marked.parse(source, { async: false }) as string;
}

export function markdownToPlain(source: string) {
  return String(source ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Drop named Markdown sections (heading plus following paragraphs)
 * so the note page does not repeat Explore further / Sources / What to explore next.
 */
export function stripMarkdownSections(
  source: string | undefined,
  headings: string[]
) {
  if (!source) {
    return "";
  }

  const names = headings
    .map((heading) => heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const dropHeading = new RegExp(`^#{1,6}\\s+(?:${names})\\s*$`, "i");
  const anyHeading = /^#{1,6}\s+/;

  const kept: string[] = [];
  let skipping = false;

  for (const line of source.split("\n")) {
    if (anyHeading.test(line)) {
      skipping = dropHeading.test(line);

      if (skipping) {
        continue;
      }
    }

    if (!skipping) {
      kept.push(line);
    }
  }

  return kept.join("\n").trim();
}

/**
 * Lift distinct, explicitly labelled evidence paragraphs into the article's
 * evidence panel without relabelling the author's scientific claims.
 * Non-evidence prose, fenced examples, quotations and lone labels stay in place.
 */
export function splitEvidenceSummary(source: string) {
  const labels = /^(?:\*\*(Measured|Observed|Inferred|Modelled|Modeled|Not established):\*\*|\*\*(Measured|Observed|Inferred|Modelled|Modeled|Not established)\*\*:)[ \t]+\S/i;
  const tokens = marked.lexer(source);
  const matches = tokens.flatMap((token, index) => {
    if (token.type !== "paragraph") return [];
    const match = token.raw.trim().match(labels);
    if (!match) return [];
    const label = (match[1] ?? match[2]).toLowerCase().replace("modeled", "modelled");
    return [{ index, label, markdown: token.raw.trim() }];
  });
  // Preserve the inline narrative when there isn't a meaningful comparison.
  if (new Set(matches.map(match => match.label)).size < 2) {
    return { evidenceBlocks: [], displayMarkdown: source };
  }
  const selected = new Set(matches.map(match => match.index));
  return {
    evidenceBlocks: matches.map(match => match.markdown),
    displayMarkdown: tokens.filter((_, index) => !selected.has(index)).map(token => token.raw).join("").trim(),
  };
}
