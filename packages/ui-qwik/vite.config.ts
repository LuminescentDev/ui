import { qwikVite } from '@qwik.dev/core/optimizer';
import { qwikRouter } from '@qwik.dev/router/vite';
import { defineConfig, type UserConfig, lazyPlugins } from 'vite-plus';
import pkg from './package.json';
import tailwindcss from '@tailwindcss/vite';
import { fmt, lint } from '../../vite.lint';
import { declarationBundle } from '../../vite.types';
import { strict } from 'oxlint-plugin-qwik';

const { dependencies = {}, peerDependencies = {} } = pkg as any;
const makeRegex = (dep: string) => new RegExp(`^${dep}(/.*)?$`);
const excludeAll = (obj: Record<string, unknown>) =>
  Object.keys(obj).map(makeRegex);

export default defineConfig(({ mode }): UserConfig => {
  return {
    staged: {
      '*': 'vp check --fix',
    },
    fmt,
    lint: {
      extends: [strict, lint!],
    },
    resolve: {
      tsconfigPaths: true,
    },
    pack: declarationBundle('lib'),
    build: {
      outDir: 'lib',
      target: 'es2020',
      lib: {
        entry: './src/index',
        formats: ['es'] as const,
        // This adds .qwik so all files are processed by the optimizer
        fileName: (_, entryName) => `${entryName}.qwik.mjs`,
      },
      rollupOptions: {
        output: {
          preserveModules: true,
          preserveModulesRoot: 'src',
        },
        // externalize deps that shouldn't be bundled into the library
        external: [
          /^node:.*/,
          ...excludeAll(dependencies),
          ...excludeAll(peerDependencies),
        ],
      },
    },
    // Only the playground needs router entries and Tailwind.
    plugins: lazyPlugins(() => [
      qwikVite(),
      mode !== 'lib' && qwikRouter(),
      mode !== 'lib' && tailwindcss(),
    ]),
  };
});
