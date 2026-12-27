/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { expect, it } from 'vite-plus/test';
import { componentDocs } from '../src/components/docs/docsData';
import { docsSections, searchDocs } from '../src/components/docs/navigation';

const sections = docsSections(componentDocs);

it('links to every interactive demo in page order without shipping code examples', () => {
  const page = readFileSync(
    new URL('../src/routes/docs/index.tsx', import.meta.url),
    'utf8'
  );
  const demos = Array.from(
    page.matchAll(/<Docs\.\w+ id="([^"]+)"/g),
    ([, id]) => '/docs/#' + id
  );
  const links = sections.slice(1).flatMap(({ links }) => links);
  expect(links.map(({ href }) => href)).toEqual(demos);
  expect(JSON.stringify(links)).not.toContain('qwikCode');
});

it('finds components by display name, class and keyword, as well as standalone guides', () => {
  const links = (query: string) =>
    searchDocs(sections, query).map(({ href }) => href);
  expect(links('  color PICKER ')).toContain('/docs/#color-picker');
  expect(links('LumBtn tailwind')).toEqual(['/docs/#button']);
  expect(links('markdown')).toContain('/docs/markdown/');
  expect(links('logos')).toContain('/docs/#icons-logos');
  expect(links('no_match')).toEqual([]);
});
