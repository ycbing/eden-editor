import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  external: ['react', 'react-dom', 'lexical', '@lexical/react', '@lexical/rich-text', '@lexical/list', '@lexical/code'],
  splitting: false,
});
