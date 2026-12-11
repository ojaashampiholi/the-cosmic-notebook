import { withBase } from "./site.ts";

export const trailTitle = "How do you find something you can’t see?";
export const trailHref = withBase("trails/finding-the-invisible/");
export const trailDescription =
  "Three notes on how astronomers turn a wobble, a faint companion, and incomplete radio data into evidence.";

export const trailStops = [
  {
    slug: "2026-12-02_black-holes_gaia-dormant-black-hole-census",
    title: "A wobble gives a black hole away",
    method: "Track the wobble",
    reason: "Start with what a visible star’s orbit can reveal about a companion that gives off no detectable light.",
    evidence: {
      measured: "Gaia tracked the changing positions of visible stars across repeated observations.",
      inferred: "The fitted orbits imply massive unseen companions that are too dim to be ordinary stars of those masses.",
      open: "The catalogue covers systems Gaia could detect; it does not tell us how many dormant black holes the Milky Way contains.",
    },
  },
  {
    slug: "2026-12-04_stars_welopoai-wide-survivor",
    title: "A planet search finds a white dwarf",
    method: "Check the companion",
    reason: "A wobble is a clue, not an identity. See how a second observing method revealed the companion.",
    evidence: {
      measured: "SPIRou tracked the red dwarf’s changing velocity, and Gemini North resolved the faint companion in images.",
      inferred: "Combining the observations gives an orbit and masses consistent with a red dwarf and a white dwarf.",
      open: "The outer orbit is not fully measured, and we still don’t know why the inner pair survived its giant-star phase on such a wide orbit.",
    },
  },
  {
    slug: "2026-11-13_black-holes_m87-ring-independent-test",
    title: "A black hole ring survives a second reconstruction",
    method: "Try another method",
    reason: "Go beyond finding a hidden object: see what remains when a team changes how it builds the image.",
    evidence: {
      measured: "The Event Horizon Telescope recorded radio signals at widely separated observatories; it did not take a conventional photograph.",
      inferred: "Multiple observing dates and two reconstruction approaches support a ring roughly 42 microarcseconds across.",
      open: "The ring itself is more robust than its width, brightness pattern, or fine detail, which vary with the method and data.",
    },
  },
] as const;
