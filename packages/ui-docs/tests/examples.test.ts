/// <reference types="node" />
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vite-plus/test';
import {
  componentDocs,
  generateLlmsTxt,
} from '../src/components/docs/docsData';

it.each(['qwik', 'react'] as const)(
  'type-checks every published %s example against the library source',
  (framework) => {
    const root = fileURLToPath(
      new URL(`../../ui-${framework}/`, import.meta.url)
    );
    // Resolve JSX and framework imports from the same dependencies as the package.
    const dir = mkdtempSync(join(root, 'node_modules', '.doc-examples-'));
    try {
      const markdown = generateLlmsTxt();
      const files = componentDocs.map((doc) => {
        const example = framework === 'qwik' ? doc.qwikCode : doc.reactCode;
        expect(example).toContain('export default');
        expect(markdown).toContain(example);
        const file = `${doc.id}.tsx`;
        writeFileSync(join(dir, file), example);
        return file;
      });
      const config = {
        extends: join(root, 'tsconfig.json'),
        files,
        include: [],
        compilerOptions: {
          noEmit: true,
          incremental: false,
          paths: {
            '~/*': [join(root, 'src/*')],
            [`@luminescent/ui-${framework}`]: [join(root, 'src/index.ts')],
          },
        },
      };
      writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify(config));
      const result = spawnSync(
        process.execPath,
        [join(root, 'node_modules/typescript/bin/tsc'), '-p', dir],
        { encoding: 'utf8' }
      );
      expect(
        result.status,
        result.stdout || result.stderr || result.error?.message
      ).toBe(0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
);

it('keeps union types inside one Markdown table cell', () => {
  const rows = generateLlmsTxt()
    .split('\n')
    .filter((row) => row.startsWith('| ') && row.includes('\\|'));
  expect(rows.length).toBeGreaterThan(0);
  for (const row of rows) expect(row.match(/(?<!\\)\|/g)).toHaveLength(5);
});
