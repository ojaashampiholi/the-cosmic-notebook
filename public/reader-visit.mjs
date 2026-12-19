// GoatCounter's documented browser endpoint: https://www.goatcounter.com/help/pixel
const origin = "https://ojaashampiholi.github.io";
const base = "/the-cosmic-notebook/";
const endpoint = "https://cosmic-notebook.goatcounter.com/count";

export function recordReaderVisit(win, doc, canonicalPath) {
  const location = win.location;
  if (location.origin !== origin || win.top !== win || win.navigator?.webdriver) return;
  const pathname = location.pathname.replace(/\/?$/, "/");
  // Never derive the analytics key from the full URL or a client query parameter.
  if (pathname !== canonicalPath || !canonicalPath.startsWith(base)
      || /[?#]/.test(canonicalPath)) return;

  try {
    if (location.hash === "#toggle-goatcounter") {
      if (win.localStorage.getItem("skipgc") === "t") win.localStorage.removeItem("skipgc");
      else win.localStorage.setItem("skipgc", "t");
      return;
    }
    if (win.localStorage.getItem("skipgc") === "t") return;
  } catch {
    if (location.hash === "#toggle-goatcounter") return;
  }

  let sent = false;
  function sendIfVisible() {
    if (sent || (doc.visibilityState && doc.visibilityState !== "visible")) return;
    sent = true;
    doc.removeEventListener("visibilitychange", sendIfVisible);
    const url = new URL(endpoint);
    url.searchParams.set("p", canonicalPath);
    url.searchParams.set("rnd", Math.random().toString(36).slice(2, 10));
    // Omit the URL query, referrer, title, screen size, and cookies.
    // The server still handles country estimation and session deduplication.
    void win.fetch(url.href, {
      mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer",
      cache: "no-store", keepalive: true,
    }).catch(() => {});
  }
  if (doc.visibilityState && doc.visibilityState !== "visible") {
    doc.addEventListener("visibilitychange", sendIfVisible);
  } else {
    sendIfVisible();
  }
}

if (typeof window !== "undefined") {
  const tag = document.querySelector("script[data-reader-visit]");
  if (tag?.dataset.readerVisit) recordReaderVisit(window, document, tag.dataset.readerVisit);
}
