import { defineConfig } from 'tsup';

export default defineConfig({
  clean: true,
  minify: true,
  target: 'es2022',
  external: ['h3', '@niledatabase/server'],
  sourcemap: true,
  dts: true,
  format: ['esm', 'cjs'],
});
