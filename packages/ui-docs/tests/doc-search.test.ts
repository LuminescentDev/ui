import { expect, it } from 'vite-plus/test';
import { componentDocs } from '../src/components/docs/docsData';
import { createDocSearch } from '../src/routes/ai/search';

const search = createDocSearch(componentDocs);
const names = (query: string) => search(query).map((doc) => doc.name);

it('keeps the full catalog and its order for blank searches', () => {
  expect(search('  \n ')).toEqual(componentDocs);
});

it.each([
  ['  nAv   mobileNavProps  ', 'Nav'],
  ['#range-input', 'RangeInput'],
  ['sidebar title', 'Sidebar'],
  ['#tabs color-picker', undefined],
  ['number-input mobileNavProps', undefined],
  ['lum-card border-gradient-1', 'LumCard'],
] as const)(
  'matches all terms across reference fields for %s',
  (query, name) => {
    expect(names(query)).toEqual(name ? [name] : []);
  }
);

it('treats punctuation as text and can clear a failed search', () => {
  expect(names('[')).toContain('SelectMenu');
  expect(names('[')).not.toHaveLength(componentDocs.length);
  expect(names('no-such-component')).toEqual([]);
  expect(search('')).toHaveLength(componentDocs.length);
});
