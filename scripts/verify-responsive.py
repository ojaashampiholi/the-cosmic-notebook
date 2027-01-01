#!/usr/bin/env python3
"""Compare built snapshots for representative Cosmic Notebook reader journeys."""
import argparse
import functools
import http.server
import json
import os
import pathlib
import tempfile
import threading

from playwright.sync_api import sync_playwright

BASE = "/the-cosmic-notebook/"
VIEWPORTS = [(1920, 1080), (1440, 900), (390, 844), (320, 740)]
CORE = ["", "archives/", "topics/", "topics/black-holes/", "search/",
        "guides/", "guides/gravitational-lensing/", "trails/", "about/"]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def serve(dist, root):
    (root / BASE.strip("/")).symlink_to(dist.resolve(), target_is_directory=True)
    handler = functools.partial(QuietHandler, directory=str(root))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_port}{BASE}"


def post_paths(dist):
    return {p.parent.relative_to(dist).as_posix() + "/" for p in
            (dist / "posts").glob("*/index.html")}


def read_page(browser, origin, route, w, h, out, label):
    context = browser.new_context(viewport={"width": w, "height": h},
                                  device_scale_factor=1, reduced_motion="reduce")
    page = context.new_page()
    # Test only the locally built website. Do not contact analytics or source sites.
    context.route("**/*", lambda r: r.continue_() if r.request.url.startswith(origin)
                  else r.abort())
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    result = {}
    try:
        response = page.goto(origin + route, wait_until="domcontentloaded")
        page.evaluate("document.fonts.ready")
        result = page.evaluate("""() => ({
          headings: [...document.querySelectorAll('h1')].map(x => x.innerText.trim()),
          title: document.title,
          overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
          nav: [...document.querySelectorAll('.site-nav a[href]')].map(a=>a.getAttribute('href')),
          railStyle: document.querySelector('.reading-rail-sticky') ?
            getComputedStyle(document.querySelector('.reading-rail-sticky')).position : null,
          facts: document.querySelectorAll('.curiosity-card .fact-source a[href]').length,
          internalImageCount: [...document.images].filter(x=>x.src.startsWith(location.origin)).length
        })""")
        result["http"] = response.status if response else None
        result["errors"] = errors
        screenshot = out / label / f"{route.strip('/').replace('/', '__') or 'home'}-{w}.png"
        screenshot.parent.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(screenshot), animations="disabled")
        if route == "archives/":
            toggle = page.locator("[data-archive-filter-toggle]")
            topic = page.locator("[data-topic-filter]").first
            if not topic.is_visible() and toggle.is_visible():
                toggle.click()
            if topic.is_visible():
                topic.click()
                page.wait_for_function(
                    "document.querySelector('[data-topic-filter][aria-pressed=true]') !== null")
                result["filter"] = True
            else:
                result["filter"] = False
        elif route == "search/":
            input_box = page.locator("[data-search-input]")
            input_box.wait_for(state="visible")
            input_box.fill("black hole")
            page.locator("[data-search-form] button[type=submit]").click()
            page.locator(".search-hit").first.wait_for(timeout=15000)
            result["search"] = True
        if route.startswith("posts/") and w > 900:
            rail = page.locator(".reading-rail-sticky")
            page.evaluate("""() => {
              const rail=document.querySelector('.reading-rail-sticky');
              const section=document.querySelector('.note-layout');
              if(rail&&section) window.scrollTo(0,Math.max(0,section.getBoundingClientRect().top+scrollY+150));
            }""")
            result["railTopAfterScroll"] = rail.bounding_box()["y"] if rail.count() else None
            page.screenshot(path=str(screenshot.with_stem(screenshot.stem+"-scrolled")),
                            animations="disabled")
    except Exception as exc:
        result["exception"] = str(exc)
    finally:
        context.close()
    return result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--before", type=pathlib.Path, required=True)
    ap.add_argument("--after", type=pathlib.Path, required=True)
    ap.add_argument("--output", type=pathlib.Path, required=True)
    args = ap.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    before, after = args.before.resolve(), args.after.resolve()
    before_posts, after_posts = post_paths(before), post_paths(after)
    if before_posts != after_posts or not before_posts:
        raise AssertionError("Published note routes changed unexpectedly")
    dated = sorted(p for p in after_posts if p.split("/")[1][:4].isdigit())
    routes = CORE + [dated[-1] if dated else sorted(after_posts)[-1]]
    rows, failures = [], []
    with tempfile.TemporaryDirectory() as tmp:
        root = pathlib.Path(tmp)
        (root / "before").mkdir()
        (root / "after").mkdir()
        sb, ub = serve(before, root / "before")
        sa, ua = serve(after, root / "after")
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch()
                for route in routes:
                    for w, h in VIEWPORTS:
                        old = read_page(browser, ub, route, w, h, args.output, "before")
                        new = read_page(browser, ua, route, w, h, args.output, "after")
                        rows.append(dict(route=route, width=w, height=h, before=old, after=new))
                        prefix = f"{route or '/'} {w}px"
                        if old.get("exception") or new.get("exception"):
                            failures.append(f"{prefix}: {old.get('exception')} / {new.get('exception')}")
                            continue
                        if old.get("http") != 200 or new.get("http") != 200:
                            failures.append(f"{prefix}: non-200 response")
                        for field in ("headings", "title", "nav", "railStyle", "facts",
                                      "internalImageCount"):
                            if not old.get("headings") or old.get(field) != new.get(field):
                                failures.append(f"{prefix}: changed {field}")
                        if new["overflow"] > max(1, old["overflow"]):
                            failures.append(f"{prefix}: new horizontal overflow {old['overflow']} → {new['overflow']}")
                        if new.get("errors"):
                            failures.append(f"{prefix}: script error {new['errors']}")
                        if route == "archives/" and not new.get("filter"):
                            failures.append(f"{prefix}: archive filter did not work")
                        if route == "search/" and not new.get("search"):
                            failures.append(f"{prefix}: search did not return results")
                        if route.startswith("posts/"):
                            expected = "sticky" if w > 900 else "static"
                            if new.get("railStyle") != expected:
                                failures.append(f"{prefix}: reading rail should be {expected}")
                browser.close()
        finally:
            sb.shutdown()
            sa.shutdown()
    report = {"note_routes": len(after_posts), "comparison_pairs": len(rows),
              "failures": failures, "checks": rows}
    (args.output / "report.json").write_text(json.dumps(report, indent=2) + "\n")
    print(f"{len(rows)} responsive comparisons; {len(after_posts)} note routes; "
          f"{len(failures)} failures")
    if failures:
        raise SystemExit("\n".join(failures))


if __name__ == "__main__":
    main()
