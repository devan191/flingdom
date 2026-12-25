import { defineConfig } from 'vite';

export default defineConfig({
  build: { ssr: 'tools/levels.ts', outDir: 'tools/.out/levels', emptyOutDir: true, copyPublicDir: false },
});
