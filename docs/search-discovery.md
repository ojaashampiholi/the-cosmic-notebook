# Search discovery and article reading rail

Implementation for backlog #47. The prior archive/payload release is already live. This is a separate candidate based on main `1510383`. The analytics/map PR is out of scope.

## SEO and reader value
**Purpose:** make source-backed science easy to discover without changing the notebook's voice, article URLs, visible headlines, scientific claims, bylines, publication dates or citations.

- Home, archive (including numbered pages), topics, About and guides have clearer search titles/descriptions. All 11 existing topic hubs have natural, distinct search metadata. The visible Home introduction names astronomy explicitly.
- The existing five evergreen guides retain their answer-first explanation and measured/inferred/unknown distinction. Six additional article-guide pairings are linked where the evidence or observing method genuinely overlaps. The 14 total reciprocal links include a concise explanation of why each note is relevant. The article link is placed beside the evidence/sources, not hidden in a separate rail.
- Fifteen existing notes covering representative discovery subjects have concise, editorially reviewed titles/descriptions in `src/data/article-search-overrides.json`. The remaining historical notes keep their unique, complete editorial title/excerpt rather than auto-truncate qualifications. New notes can specify optional `searchTitle` and `searchDescription` directly; otherwise the existing fields remain valid. Search engines can select different titles and snippets.
- The release does not add meta keywords, spam pages, repetitive FAQ schema or fabricate search volumes. Article/guide structured content and original source links remain intact. The existing llms.txt catalogue is maintained for suitable consumers, not a Google ranking tactic.
- Future edits to the metadata override map and guide-note associations are covered by the IndexNow URL selector.

## Keyword hypotheses, not measured volume
| Topic | Question / search intent |
|---|---|
| Black Holes | how does Gaia find unseen black holes; dormant black holes |
| Stars & Stellar Evolution | neutron star companions; white dwarfs; stellar death |
| Exoplanets | how JWST detects atmospheres; transmission spectroscopy; sub-Neptune interiors |
| Planet Formation | formation of protoplanetary disks; TESS exocomet transits |
| Solar System & Planetary Science | ESA Hera, Didymos/Dimorphos; Bennu chemistry |
| Astrobiology & Habitability | evidence for ocean moons; conditions for habitability |
| Galaxies & Galactic Evolution | how galaxies lose gas and stop forming stars |
| Cosmology & Early Universe | cosmic dawn; earliest galaxies; cosmic structure |
| Gravity & Fundamental Physics | evidence for gravitational physics; dark matter searches |
| Sun & Space Weather | magnetic reconnection; coronal heating |
| Telescopes & Observatories | how Gaia, Webb and other instruments measure the universe |

Prioritize relevant questions and the distinctive evidence behind them, not all synonyms or generic “space news.” Use Search Console/Bing performance data to choose later evergreen guide gaps.

## Technical verification and indexing boundary
Latest merged release (#46): live project sitemap alias, sitemap index and child sitemap fetched HTTP 200. Numbered archive pages are real, self-canonical and included in the sitemap; internal filter assets omitted. GitHub Pages host-root `/robots.txt` returns 404, which is not a disallow. The project-level robots file returns 200, but crawlers consult robots.txt at the hostname root; do not rely on the project file alone for sitemap discovery.

[GitHub Pages run 51087908936](https://github.com/ojaashampiholi/the-cosmic-notebook/actions/runs/51087908936) recorded an IndexNow HTTP 200 accepting 148 URLs. Acceptance is not indexing, ranking or a Google submission. This PR has no verified owner-side Google/Bing dashboard result. Owner action: use exact URL-prefix Search Console property, submit the project sitemap index and inspect the homepage and representative articles/guides after release. Do not repeatedly request indexing while a request is pending. Keep actual indexing and impressions in the open backlog (not falsely complete).

References: [Google Search Essentials](https://developers.google.com/search/docs/essentials), [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [snippet advice](https://developers.google.com/search/docs/appearance/snippet), [Bing URL submission](https://www.bing.com/webmasters/help/URL-Submission-62f2860b), [NASA evidence-first explainer](https://science.nasa.gov/mission/webb/science-overview/science-explainers/how-do-we-know-there-are-black-holes/), [Astrobites editorial approach](https://astrobites.org/about/). These substantiate the implementation patterns, not predicted traffic.

## Sidebar regression
The previous rail only had position:sticky when width exceeded 900px **and** height reached 750px. That incorrectly disabled stickiness on a normal short laptop browser. The candidate keeps the rail sticky at desktop widths above 900px regardless of viewport height, caps it to the viewport, allows the rail to scroll independently when taller than the available space, and provides a keyboard focusable scroll region. At 900px and below the rail stays after the article without obscuring reading. The rail naturally releases when the article ends; it should not overlay the full-width related notes below.

Acceptance: a scroll to 700 CSS pixels on the 21 December article keeps the rail top at 16px at 1440x700 and 1280x650 (previously offscreen at -565px). Also check 1024x600 and 901x480, the 900px breakpoint, and 390/320px phone layouts. Test every article at a formerly failing desktop viewport and verify representative guide links/search without overflowing.

## Candidate test results
The final build, discovery and 10 unit tests pass. All 148 HTML paths remain unchanged. All 117 article JSON-LD graphs and visible headline, excerpt, evidence, body and original sources match the baseline. Browser testing checked every article at 1280×650; 29 major routes at 1440, 390 and 320px; and 9 width/height combinations for the sticky rail. Seven representative full-text queries found their expected notes on both builds.

A controlled single-cold-load smoke test (80ms latency, 1.6 Mbit/s down; not a repeated benchmark or field data) found unchanged request counts on Home, Archive and the sample article: desktop 9/5/4, mobile 6/5/4. Raw Home HTML is 91,854 → 92,150 bytes; Archive 49,993 → 50,173; sample article 32,668 → 33,037. Desktop load: Home 2.348 → 2.323s, Archive 0.716 → 0.672s, sample article 0.459 → 0.459s. Mobile load: Home 1.019 → 0.943s, Archive 0.669 → 0.674s, sample article 0.451 → 0.457s. Treat these small differences as smoke-test observations, not a speed claim. The previous measured pagination savings remain.
