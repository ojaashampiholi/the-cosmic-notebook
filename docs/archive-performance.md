# Archive pagination and loading regression checks

Baseline: main `661f967` (PRs 45 and 44 merged). Candidate: the pagination and shared navigation changes in this PR, not a live deployment. Both builds contain the same 117 notes.

## Why this changed
Previously, the homepage hydrated 117 note cards and the archive hydrated 117 note rows, hiding all but the current selection in the browser. Numbered archive routes redirected back to the oversized archive. Now the homepage delivers nine recent cards plus its featured note; the archive delivers 30 rows per route (30, 30, 30, 27). Links traverse all pages without JavaScript. On-demand filter catalogues preserve multi-topic filtering with the original component styles, and the compact visit-title snapshot preserves detection of newly published notes. The daily reading trail and Pagefind are unchanged.

## Lab loading comparison
Cold Chromium contexts, cache disabled, same local HTTP server configuration (no compression), simulated network 80 ms latency, 200,000 bytes/s down and 100,000 bytes/s up, no CPU throttle. Alternate candidate/baseline order; three repetitions per route/viewport. Largest-contentful-paint (LCP) captured via PerformanceObserver; metrics are lab observations, not Lighthouse scores or field Core Web Vitals.

| Route / width | Initial HTML bytes | DOM elements | Transfer bytes | Requests | Median load | Median LCP |
|---|---:|---:|---:|---:|---:|---:|
| Home 1440 | 246,840 → 91,854 | 1,979 → 357 | 590,041 → 438,687 | 7 → 9 | 3.054 → 2.423 s | 536 → 588 ms |
| Archive 1440 | 149,521 → 49,993 | 1,187 → 401 | 169,871 → 76,276 | 3 → 5 | 944 → 698 ms | 448 → 476 ms |
| Home 390 | 246,840 → 91,854 | 1,979 → 357 | 285,941 → 134,587 | 4 → 6 | 1.531 → 0.944 s | 500 → 536 ms |
| Archive 390 | 149,521 → 49,993 | 1,187 → 401 | 169,871 → 76,276 | 3 → 5 | 958 → 662 ms | 452 → 440 ms |

Home HTML fell 62.8%; archive HTML fell 66.6%. Gzip estimates from the raw files fell from 40,535 to 17,811 bytes and 28,037 to 10,248 bytes respectively (actual hosting compression may differ). Additional shared JS module requests and small LCP regressions in three comparisons are explicit trade-offs; these small samples do not establish field significance.

All 146 prior HTML route paths are retained, including three formerly redirected numbered pages; two new internal partial catalogue assets are excluded from the sitemap and carry noindex. Median article HTML is 33,291 → 33,366 bytes owing primarily to the shared About link; no article performance improvement is claimed. Filter interaction downloads the catalogue once per document; default views do not download it.

## Acceptance gates
- `npm run build` (Astro diagnostics, static output, Pagefind and discovery verification).
- `node --experimental-strip-types --test tests/*.test.mjs`.
- `node scripts/check-discovery.mjs --dist` verifies all 117 note links occur once across archive pages, correct self-canonical numbered routes, and internal catalogue exclusion.
- Chromium manual/automated flows: Home and Archive filters (multi-topic union), static next links, legacy query, filtered pagination and reload, search, About navigation at 1440/1024/768/390/320 CSS pixels. All widths passed. No-JavaScript archive reaches all 117 notes. Screenshots retained outside the code repository for review.

## After merge
Repeat a live browser check and track Search Console/field Core Web Vitals separately; the lab run cannot prove search ranking or traffic uplift.
