import { defineConfig } from 'vite';

export default defineConfig({
  build: { ssr: 'tools/sheet.ts', outDir: 'tools/.out/sheet', emptyOutDir: true, copyPublicDir: false },
});
