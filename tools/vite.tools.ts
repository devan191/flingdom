import { defineConfig } from 'vite';

// ENTRY picks the tool: ENTRY=campaign npx vite build --config tools/vite.tools.ts
const entry = process.env.ENTRY ?? 'balance';
export default defineConfig({
  build: { ssr: `tools/${entry}.ts`, outDir: `tools/.out/${entry}`, emptyOutDir: true, copyPublicDir: false },
});
