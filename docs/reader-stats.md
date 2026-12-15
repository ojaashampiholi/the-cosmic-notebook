# Notebook reader stats

The default build does not load analytics or show counters. The dashboard and token stay private; only path-level visit counts and grouped country counts are public. Counts follow GoatCounter's default deduplicated visit metric, not unique people or raw reloads. Today is UTC because the provider documents hour-based report boundaries. The geography window ends the previous UTC day and hides countries below five visits. No backfill from the old dashboard.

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
4. Run “Deploy Astro site to GitHub Pages” on main with “Refresh reader stats and publish” checked. Check that the dashboard records one expected route from a fresh visit and that the next refresh publishes the aggregate JSON. Browsers that block the tracker won't be counted. The same workflow targets a refresh every two hours, with GitHub scheduling delays possible.
5. To disable, set `PUBLIC_READER_STATS_ENABLED` to `false` and deploy on the next normal main push. Disabling the variable alone does not remove the previously deployed script. To disable immediately, also revoke collection on the GoatCounter side or publish the disabled build.

The calendar label and last-updated time are UTC. Scheduled refresh failure preserves the previous deployment; a normal content push can still publish without a snapshot. Readers cannot see a last-day count labeled as today's. Map boundaries are illustrative: Natural Earth public-domain 1:110m admin-0 v5.1.2, projected into simplified SVG commands, excluding Antarctica (source GeoJSON SHA-256: 6866c877d39cba9c357620878839b336d569f8c662d3cfab4cb1dbe2d39c977f). No third-party script or tile server is needed to draw the map.
