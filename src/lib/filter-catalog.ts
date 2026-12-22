/** The server-rendered catalogue is inert inside a template until a reader
 * requests a topic filter. Only the matching page is inserted into the DOM. */
export function lazyCatalogue(url: string) {
  let loaded: Promise<HTMLElement[]> | undefined;
  return () => {
    if (!loaded) loaded = fetch(url).then(async response => {
      if (!response.ok) throw new Error("Catalogue unavailable");
      const doc = new DOMParser().parseFromString(await response.text(), "text/html");
      const template = doc.querySelector<HTMLTemplateElement>("template[data-catalogue]");
      if (!template) throw new Error("Catalogue missing");
      return Array.from(template.content.querySelectorAll<HTMLElement>("[data-post-card]"));
    }).catch(error => {
      loaded = undefined;
      throw error;
    });
    return loaded;
  };
}

export function matchTopics(cards: HTMLElement[], selected: Set<string>) {
  return cards.filter(card => selected.size === 0 ||
    (JSON.parse(card.dataset.topics ?? "[]") as string[]).some(topic => selected.has(topic)));
}
