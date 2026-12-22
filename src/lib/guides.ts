import { withBase } from "./site.ts";

export type Guide = {
  slug: string;
  title: string;
  description: string;
  summary: string;
  topics: string[];
  sections: { heading: string; paragraphs: string[] }[];
  diagram: { alt: string; caption: string; labels: [string, string, string] };
  evidence: [string, string, string];
  notes: string[];
  noteContexts?: Record<string, string>;
  sources: { title: string; url: string }[];
};

const input = import.meta.glob<{ default: Guide }>("../data/guides/*.json", { eager: true });
export const guides = Object.values(input).map(({ default: guide }) => guide);
export const guideIndexHref = withBase("guides/");
export const guideHref = (slug: string) => withBase(`guides/${slug}/`);
