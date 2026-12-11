// A new Latest visit starts after a 30-minute gap between page loads.
// Snapshots use note paths rather than dates, so late or backdated posts count.
export const VISIT_GAP_MS = 30 * 60 * 1000;

/**
 * @param {unknown} previous
 * @param {string[]} current
 * @param {number} now
 */
export function trackVisit(previous, current, now) {
  /** @param {unknown} value @returns {value is string[]} */
  const isSnapshot = (value) => Array.isArray(value) && value.every((id) => typeof id === "string");

  const saved = previous && typeof previous === "object" &&
    "lastOpened" in previous && typeof previous.lastOpened === "number" &&
    Number.isFinite(previous.lastOpened) && previous.lastOpened <= now &&
    "baseline" in previous && isSnapshot(previous.baseline) &&
    "known" in previous && isSnapshot(previous.known) ? previous : null;

  const baseline = !saved ? current :
    now - saved.lastOpened >= VISIT_GAP_MS ? saved.known : saved.baseline;
  const baselineIds = new Set(baseline);
  const known = [...new Set([...(saved?.known ?? []), ...current])];

  return {
    newIds: current.filter((id) => !baselineIds.has(id)),
    state: { lastOpened: now, baseline, known },
  };
}
