import type { ComponentDocEntry } from '../../components/docs/docsData';

export function createDocSearch(docs: ComponentDocEntry[]) {
  const index = docs.map((doc) =>
    [
      `#${doc.id}`,
      doc.name,
      doc.description,
      doc.category,
      ...(doc.props ?? []).map(
        (prop) => `${prop.name} ${prop.type} ${prop.description}`
      ),
      ...(doc.slots ?? []).map((slot) => `${slot.name} ${slot.description}`),
      doc.qwikCode,
      doc.reactCode,
    ]
      .join('\n')
      .toLowerCase()
  );

  return (query: string) => {
    const input = query.trim().toLowerCase();
    if (!input) return docs;
    const terms = input.split(/\s+/);
    return docs.filter((_, i) =>
      terms.every((term) => index[i].includes(term))
    );
  };
}
