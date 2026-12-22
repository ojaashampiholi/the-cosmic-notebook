# The Cosmic Notebook

[![Live on GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-0b1120?logo=githubpages&logoColor=aebdff)](https://ojaashampiholi.github.io/the-cosmic-notebook/)

A public notebook of clear, source-backed notes on astronomy, astrophysics, physics, and space science.

The Cosmic Notebook is written and curated by **[Ojaas Hampiholi](https://github.com/ojaashampiholi)**. It is part of the same public identity as his other writing: shorter technical notes on LinkedIn, longer essays on Medium, and fiction on Substack. It is not a journal, a news feed, or a substitute for the papers it cites. It is a place to slow down, understand a result well enough to explain it, and leave a trail that other curious readers can follow.

**Live site:** [https://ojaashampiholi.github.io/the-cosmic-notebook/](https://ojaashampiholi.github.io/the-cosmic-notebook/)

## About

Most days, something in space science is worth pausing over: a black hole that launches a jet, a planet still being born, a telescope that maps the dark universe. The notebook takes one of those findings at a time, reads the primary sources, and writes a note that a general reader can enter without losing the uncertainty that makes the original work interesting.

Notes are selective on purpose. There is already more astronomy published than any one person could reasonably follow. Each entry is chosen because it asks a question worth keeping.

Wherever possible, the note points back to the paper, observatory, university, or space agency that made the result possible. Treat those sources as the authority. The notebook explains; it does not replace.

## Live site

The site is a static Astro build, published with GitHub Pages from this repository.

| Page | URL |
| --- | --- |
| Latest notes | https://ojaashampiholi.github.io/the-cosmic-notebook/ |
| Archive | https://ojaashampiholi.github.io/the-cosmic-notebook/archives/ |
| About | https://ojaashampiholi.github.io/the-cosmic-notebook/about/ |
| LLM-readable catalogue | https://ojaashampiholi.github.io/the-cosmic-notebook/llms.txt |

Homepage note previews and archive rows open the in-site post (`/the-cosmic-notebook/posts/{slug}/`). Original source links appear on the expanded note. The homepage serves the day's feature and nine recent preview cards; the archive serves 30 chronological notes per page at `/archives/`, `/archives/2/` and onward. Ordinary links work without JavaScript. Multi-topic filters load an inert, same-origin catalogue only on demand and preserve paper styling; full-text search still uses Pagefind. Existing `?page=` archive links resolve to the numbered pages when JavaScript is available. The catalogue routes and search page are excluded from the sitemap; numbered archive pages have their own canonical URLs.

Each full note ends with one **Sources** block for the original papers and institutions, then a separate **Related notes** section: four existing posts, ranked by shared topic and then recency. If fewer than four notes share a topic, the remaining cards are other recent notes. Related-note links are always internal slug pages, never a second copy of Sources. Article pages use a plain paper sheet; homepage and archive cards keep the mixed paper styles.

## Authorship

The Cosmic Notebook is a personal project of **Ojaas Hampiholi**.

He is not writing as a professional astronomer. The About page is the honest version of that: a careful, curious reader who follows credible research, tries to explain it plainly, and keeps a public record of what seemed worth returning to. Corrections, disagreements, and better sources are welcome.

### Find Ojaas elsewhere

- [The Cosmic Notebook (live)](https://ojaashampiholi.github.io/the-cosmic-notebook/)
- [GitHub profile](https://github.com/ojaashampiholi)
- [LinkedIn](https://www.linkedin.com/in/ojaashampiholi/)
- [Medium](https://medium.com/@ojaashampiholi)
- [Substack](https://ojaashampiholi.substack.com/)
- [Kaggle](https://www.kaggle.com/ojaashampiholi)
- Email: [ojaas2013@gmail.com](mailto:ojaas2013@gmail.com)

## What’s in a note

Every note lives as JSON under `src/content/posts/`. Astro’s content collection loads those files and builds one page per slug.

Required fields:

| Field | Role |
| --- | --- |
| `title` | Headline on cards and the note page |
| `topic` | One or more fields, separated by `/` (for example `Black Holes / Cosmology & Early Universe`) |
| `date` | Publication date for the note |
| `freshness` | How recent the underlying result is |
| `excerpt` | Visible summary, card copy, JSON-LD description and fallback search description |
| `searchTitle` (optional) | Concise, accurate search title without changing the visible headline or URL |
| `searchDescription` (optional) | Source-backed search/social snippet; keep uncertainty and important qualifiers |
| `whyItMatters` | Why a general reader should care |
| `exploreFurther` | One primary external source (`label` + `url`); the quieter “Primary source” on cards |
| `whatToExploreNext` | A next question, kept in the JSON and `llms.txt` |
| `sources` | The papers, institutions, and reports behind the note |

`body` is a Markdown string rendered on the note page (`/posts/{slug}/`). The schema still allows a note without `body`, but every published note in this repository includes one, typically a few hundred to roughly eight hundred words, written from the note’s own sources. Cards and structured article data retain the full excerpt and why-it-matters text. Search and social metadata use the optional editorial search fields (or existing excerpt/title); they need not be generated by mechanically truncating the visible summary. Headings such as “Explore further” or “What to explore next” inside `body` are stripped at render time so they do not duplicate the **Sources** block.

`image` is optional. The note page shows a larger picture under the title, and homepage, archive, and related-note cards use a smaller thumbnail. On list pages, illustrated cards place the thumbnail beside the excerpt while text-only cards use the full text width. Both use the same card footer and spacing. The daily workflow targets six or seven illustrated notes per rolling ten when relevant images with verified reuse terms are available.

| Field | Role |
| --- | --- |
| `src` | File path under `public/`, for example `images/notes/moon-nearside-lro.jpg` |
| `url` | Remote image address, used only when `src` is absent |
| `thumbSrc` | Smaller file for cards. If omitted, cards use `src` or `url` |
| `alt` | A plain description of what the picture shows |
| `credit` | Who made the image. Shown on the note and on the card |
| `license` | The verified reuse terms, such as public domain, CC BY 4.0, or NASA educational media use |
| `sourceUrl` | Page for the image, linked from the note |

One of `src` or `url` is required. Images in this repository are downloaded into `public/images/notes/` so the site does not hotlink another host. `src/content/used-note-images.json` lists every image id and filename already used. A repeated id or filename fails `npm run build`.

New notes are added as dated JSON files. The build regenerates `public/llms.txt` and topic preview images, then checks the image ledger, before compiling the site.

### Dated editorial updates

When writing a new note, give it a recognisable subject (mission, object, telescope or method), one clearly supported reader question, and an optional short search description. Historical metadata overrides live in `src/data/article-search-overrides.json`; newly written notes should use the optional fields directly. Avoid repeating keyword variants or removing uncertainty just to shorten a snippet. Search engines choose what to display.

For a substantive correction or a change in the evidence (for example, a preprint becomes a published paper), keep the original `date` and add an entry to the note’s optional `updates` array. Dates use `YYYY-MM-DD`. In `summary`, say what changed and why; add supporting references to the note’s `sources` as needed. Leave ordinary typo fixes out of the log.

```json
"updates": [
  {
    "date": "2026-12-11",
    "summary": "Replaced the preprint reference with the journal version. The conclusion is unchanged."
  }
]
```

This is an illustrative entry, not an update to an existing note. Entries appear newest first on the article page. They update that article’s modified date without moving it up Latest or republishing it to RSS.

## Stack

- **Astro** static site, with typed content collections
- **GitHub Pages** at `/the-cosmic-notebook/`
- JSON notes in `src/content/posts/`
- Optional Markdown bodies rendered with `marked`
- Optional note images stored in `public/images/notes/`
- Per-note titles, canonical URLs, Open Graph/Twitter tags, and BlogPosting JSON-LD

The Pages `base` path is set in `astro.config.mjs`. Internal links should go through `withBase()` / `postHref()` in `src/lib/site.ts` so they keep working on GitHub Pages.

## Local development

```bash
npm install
npm run dev
```

`npm run dev` and `npm run build` both refresh `llms.txt` and topic preview images, then check the note-image ledger, before the site compiles.

```bash
npm run build
npm run preview
```

`npm run build` runs `astro check` and then the static build. Preview the result at `http://localhost:4321/the-cosmic-notebook/`.

## License and credits

There is no separate license file in this repository. The notebook’s prose is written and curated by Ojaas Hampiholi. The scientific claims belong to the cited papers, observatories, universities, and space agencies — follow those links for the authoritative account.

If you quote or share a note, a suitable short attribution is: **The Cosmic Notebook by Ojaas Hampiholi**.

### Publishing and recovery

The Pages workflow ignores main-branch pushes that contain only files under `automation/state/**`. A push with any article, asset, ledger or code change still builds and deploys. Pull request builds remain unfiltered. If a content-bearing deployment fails, re-run that content-bearing workflow in GitHub Actions and verify the actual note URL; a checkpoint write is not a deployment trigger.

The evidence panel promotes separate labelled paragraphs when the note provides two or more distinct evidence labels (Measured, Observed, Inferred, Modelled/Modeled or Not established). A lone label remains in the note; model predictions are not renamed measurements.
