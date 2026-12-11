import type { NotebookPost } from "./posts.ts";

const starters: Readonly<Record<string, string>> = {
  "Astrobiology & Habitability": "2026-10-05_solar-system_enceladus-salt-sorting",
  "Black Holes": "2026-12-02_black-holes_gaia-dormant-black-hole-census",
  "Cosmology & Early Universe": "2026-11-09_cosmology_venus-galaxy-cluster-lenses",
  "Exoplanets": "2026-11-06_exoplanets_flip-hidden-planet",
  "Galaxies & Galactic Evolution": "2026-12-08_galaxies_abell-3408-hydrogen-tail",
  "Gravity & Fundamental Physics": "2026-09-06_fundamental-physics_lz-dark-matter-candidate",
  "Planet Formation": "2026-11-18_planet-formation_beta-pictoris-dirty-ice",
  "Solar System & Planetary Science": "2026-11-21_solar-system_kuiper-belt-heavy-water",
  "Stars & Stellar Evolution": "2026-12-04_stars_welopoai-wide-survivor",
  "Sun & Space Weather": "2026-11-17_sun-space-weather_cme-squeezing-magnetic-field",
  "Telescopes & Observatories": "2026-11-08_telescopes_lofar-ultradeep-radio-map",
};

export function topicStarter(topic: string, notes: readonly NotebookPost[]) {
  return notes.find((note) => note.id === starters[topic]) ?? notes[0];
}
