# Notebook reader stats

The default build does not load analytics or show counters. The browser sends only the canonical path and a cache buster through GoatCounter’s documented count endpoint, with no referrer or cookies; it does not load the provider's script. The dashboard and token stay private; only path-level visit counts and grouped country counts are public. Counts follow GoatCounter's default deduplicated visit metric, not unique people or raw reloads. Daily visitors are recorded visits on the most recent completed UTC day. Overall visitors use that same cutoff and count recorded visits since activation, not unique people over time. The actual date appears in Stats details. The geography window ends the previous UTC day and hides countries below five visits. No backfill from the old dashboard.

## Preview without collection

```sh
npm ci
PUBLIC_READER_STATS_PREVIEW=true npm run dev
```

Open the homepage, /archives/, a note, and a guide under /the-cosmic-notebook/. Sample figures are labeled and are available only in the local development server. Do not point a test build at live tracking.

## Enable after review

1. Confirm the dedicated dashboard is cosmic-notebook.goatcounter.com. Keep Sessions enabled and use UTC as the GoatCounter reporting time zone. Leave individual pageview collection off.
2. Create an API token from your GoatCounter user menu → API, restricted to reading stats for this site. Save it as the GitHub Actions repository secret `GOATCOUNTER_STATS_TOKEN`. Never paste it into source, an issue, a PR, or chat.
3. Set the Actions repository variable `GOATCOUNTER_START_DATE` to the UTC activation date (YYYY-MM-DD). Then set `PUBLIC_READER_STATS_ENABLED` to `true` when ready to collect.
4. Run “Deploy Astro site to GitHub Pages” on main with “Refresh reader stats and publish” checked. The workflow verifies read access to page and country stats against a completed day before building with tracking, even if it is activation day. Check that the dashboard records one expected route from a fresh visit and that the next refresh publishes the aggregate JSON. Browsers that block the tracker won't be counted. Stats refresh as part of the regular site deploy when the daily note publishes, with no additional scheduled deploys. The first report will not appear until a UTC day of tracking has ended.
5. To disable, set `PUBLIC_READER_STATS_ENABLED` to `false` and deploy on the next normal main push. Disabling the variable alone does not remove the previously deployed script. To disable immediately, also revoke collection on the GoatCounter side or publish the disabled build.

Dates use UTC. A manual refresh failure preserves the previous deployment. On a normal content push, a failed access check allows the notes to publish with tracking disabled; a later snapshot failure can still publish the reading site without counters. A missed deploy does not change the report date. Map boundaries are illustrative: Natural Earth public-domain 1:110m admin-0 v5.1.2, projected into simplified SVG commands, excluding Antarctica (source GeoJSON SHA-256: 6866c877d39cba9c357620878839b336d569f8c662d3cfab4cb1dbe2d39c977f). No third-party script or tile server is needed to draw the map.
