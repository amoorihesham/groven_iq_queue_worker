import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/worker.ts'],
  format: ['esm'],
  splitting: false,
  platform: 'node',
  minify: true,
  clean: true,
  outDir: 'dist',
});
