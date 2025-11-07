import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/cli/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  treeshake: true,
  minify: false,
  target: 'es2022',
  outDir: 'dist',
  shebang: {
    'src/cli/index.ts': '#!/usr/bin/env node',
  },
  esbuildOptions(options) {
    options.conditions = ['import', 'require'];
  },
});

