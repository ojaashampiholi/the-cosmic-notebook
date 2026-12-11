import { withBase } from "./site.ts";

export const trailTitle = "How do you find something you can’t see?";
export const trailIndexHref = withBase("trails/");

export type TrailEvidence = { measured: string; inferred: string; open: string };
type TrailStop = { slug: string; title: string; method: string; reason: string; evidence?: TrailEvidence };
export type ReadingTrail = {
  slug: string;
  title: string;
  description: string;
  prompt: string;
  stops: readonly [TrailStop, ...TrailStop[]];
};

export function readingTrailHref(slug: ReadingTrail["slug"]) {
  return withBase(`trails/${slug}/`);
}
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

export const readingTrails: readonly ReadingTrail[] = [
  {
    slug: "finding-the-invisible",
    title: trailTitle,
    description: trailDescription,
    prompt: "As you read, ask: what did the instrument record, and what did the researchers have to infer?",
    stops: trailStops,
  },
  {
    slug: "weighing-the-unreachable",
    title: "How do we weigh something we can’t touch?",
    description: "Watch a star move, see a galaxy cluster bend light, and learn why two equally bright galaxies can contain different amounts of stellar mass.",
    prompt: "As you read, ask: which part of the system are we weighing, and what assumptions turn the signal into a mass?",
    stops: [
      {
        slug: "2026-11-12_stars_j0008-hidden-heavy-neutron-star",
        title: "Weigh an unseen companion from a red giant’s orbit",
        method: "Track an orbit",
        reason: "Start with one star. Combining its motion across the sky with its motion toward and away from us gives a mass estimate for the unseen companion, but not a certain identity.",
      },
      {
        slug: "2026-11-09_cosmology_venus-galaxy-cluster-lenses",
        title: "Map a galaxy cluster by how it bends light",
        method: "Follow distorted light",
        reason: "Scale up to a cluster. Instead of tracking a moving star, use the positions of multiple images of background galaxies to infer where the foreground mass sits.",
      },
      {
        slug: "2026-09-03_galaxy-evolution_hidden-mass-early-galaxies",
        title: "See how faint stars change a galaxy’s weigh-in",
        method: "Count by starlight",
        reason: "Now ask about stellar mass specifically. This note shows why a galaxy can hide more mass in faint stars than its brightness alone would suggest.",
      },
    ],
  },
  {
    slug: "what-worlds-are-made-of",
    title: "How do we know what a planet is made of?",
    description: "Use density to narrow down a planet’s interior, read molecules in filtered starlight, then ask whether a moon’s ice grains represent its ocean.",
    prompt: "As you read, ask: which part of the world did we sample, and what could that sample be hiding?",
    stops: [
      {
        slug: "2026-11-28_exoplanets_sub-neptune-mass-recheck",
        title: "Narrow down what’s inside four sub-Neptunes",
        method: "Compare mass and size",
        reason: "Start with bulk density. It can rule out some interiors, but a water-rich interior and a thin hydrogen-helium envelope can both explain some measurements.",
      },
      {
        slug: "2026-10-19_exoplanets_wasp-94a-b-two-limbs",
        title: "Read the two edges of a hot Jupiter",
        method: "Read filtered starlight",
        reason: "Move from the whole planet to its atmosphere. Different wavelengths reveal some molecules, while aerosols hide features on the planet’s morning edge.",
      },
      {
        slug: "2026-10-05_solar-system_enceladus-salt-sorting",
        title: "Trace salty ice grains back to a buried ocean",
        method: "Check what the sample represents",
        reason: "Finish closer to home. Cassini could sample ice grains directly, but freezing may have sorted their salts before they escaped. A direct sample still needs interpretation.",
      },
    ],
  },
];

export function findTrailStop(slug: string) {
  for (const trail of readingTrails) {
    const index = trail.stops.findIndex((stop) => stop.slug === slug);
    if (index !== -1) return { trail, index, stop: trail.stops[index]! };
  }
}
