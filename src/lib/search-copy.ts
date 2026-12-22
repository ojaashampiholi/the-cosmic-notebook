import type { NotebookPost } from "./posts.ts";
import overrides from "../data/article-search-overrides.json" with { type: "json" };

export type SearchCopy = { title: string; description: string };

type Override = Partial<SearchCopy>;
const historicalOverrides: Record<string, Override> = overrides;

/** Editorial overrides are optional and never change the URL, visible headline, excerpt or article schema. */
export function articleSearchCopy(post: Pick<NotebookPost, "id" | "data">): SearchCopy {
  const legacy = historicalOverrides[post.id];
  return {
    title: post.data.searchTitle || legacy?.title || post.data.title,
    description: post.data.searchDescription || legacy?.description || post.data.excerpt,
  };
}

/** Natural reader language for existing topic notebook hubs. */
export const topicSearchCopy: Readonly<Record<string, SearchCopy>> = {
  "Astrobiology & Habitability": {title:"Astrobiology & Habitability",description:"Explore evidence for habitable worlds, ocean moons, biosignatures and the chemistry that could precede life."},
  "Black Holes": {title:"Black Hole Discoveries & Evidence",description:"Discover stellar and supermassive black holes, how astronomers find unseen companions, and what observations reveal about jets and accretion."},
  "Cosmology & Early Universe": {title:"Cosmology & the Early Universe",description:"Explore cosmic dawn, the first galaxies, reionization, dark matter and observations used to reconstruct the history of the universe."},
  "Exoplanets": {title:"Exoplanet Discoveries & Atmospheres",description:"Discover planets beyond our Solar System, how telescopes detect them, and what transits, spectra and orbital measurements can reveal."},
  "Galaxies & Galactic Evolution": {title:"Galaxies & Galactic Evolution",description:"Follow how galaxies form, merge, build stars and lose gas, from the Milky Way to the earliest galaxies we can observe."},
  "Gravity & Fundamental Physics": {title:"Gravity & Fundamental Physics",description:"Explore how astronomical observations test gravity, relativity and dark matter, including the limits of the evidence."},
  "Planet Formation": {title:"Planet Formation & Protoplanetary Disks",description:"Learn how disks of dust, ice and gas assemble worlds through observations of young stars and planetary systems."},
  "Solar System & Planetary Science": {title:"Solar System & Planetary Science",description:"Explore discoveries about planets, moons, asteroids and comets, and what missions reveal about our own Solar System."},
  "Stars & Stellar Evolution": {title:"Stars & Stellar Evolution",description:"Follow the lives of stars, including binary systems, brown dwarfs, supernovae, white dwarfs and neutron stars."},
  "Sun & Space Weather": {title:"Sun & Space Weather Discoveries",description:"Explore solar activity, magnetic reconnection and the changing space environment near Earth through source-backed astronomy notes."},
  "Telescopes & Observatories": {title:"Astronomy Telescopes & Observatories",description:"Discover how astronomical observatories, sky surveys and spacecraft measure light and reveal otherwise hidden objects."},
};
