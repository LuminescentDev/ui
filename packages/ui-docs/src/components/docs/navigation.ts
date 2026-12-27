import type { ComponentDocEntry } from './docsData';

export type DocsLink = {
  href: string;
  title: string;
  description?: string;
  keywords?: string;
};

export type DocsSection = { title: string; links: DocsLink[] };

export function docsSections(catalog: ComponentDocEntry[]): DocsSection[] {
  const tailwind: DocsLink[] = [];
  const components: DocsLink[] = [];
  for (const { id, name, description, category } of catalog) {
    const links = category === 'Tailwind Components' ? tailwind : components;
    links.push({
      href: `/docs/#${id}`,
      title: id
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' '),
      description,
      keywords: `${name} ${category}`,
    });
  }
  components.push({ href: '/docs/#icons-logos', title: 'Icons & Logos' });
  return [
    {
      title: 'Documentation',
      links: [
        {
          href: '/docs/#get-started',
          title: 'Get Started',
          keywords: 'installation readme',
        },
        { href: '/docs/markdown/', title: 'Markdown Cheatsheet' },
      ],
    },
    { title: 'Tailwind Components', links: tailwind },
    { title: 'Qwik Components', links: components },
  ];
}

export function searchDocs(sections: DocsSection[], query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/);
  return sections.flatMap(({ links }) =>
    links.filter((link) => {
      const text = [link.href, link.title, link.description, link.keywords]
        .join(' ')
        .toLowerCase();
      return terms.every((term) => text.includes(term));
    })
  );
}
