import { defineConfig } from 'tsup';

export default defineConfig({
  clean: true,
  minify: true,
  target: 'es2022',
  sourcemap: true,
  dts: true,
  format: ['esm', 'cjs'],
  external: ['elysia'],
});
