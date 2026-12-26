import type { PackUserConfig } from 'vite-plus/pack';

// NodeNext cannot resolve the extensionless relative imports in tsc’s declarations.
export function declarationBundle(outDir: string): PackUserConfig {
  return {
    entry: ['src/index.ts'],
    tsconfig: 'tsconfig.types.json',
    dts: { dtsOnly: true },
    deps: { neverBundle: true },
    fixedExtension: false,
    clean: false, // Keep the JavaScript emitted by the library build.
    outDir,
  };
}
