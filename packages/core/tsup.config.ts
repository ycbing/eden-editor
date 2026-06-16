import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/styles/editor.css'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  external: ['lexical', '@lexical/rich-text', '@lexical/code', '@lexical/list', '@lexical/react'],
  splitting: false,
});
