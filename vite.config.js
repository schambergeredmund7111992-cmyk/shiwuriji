import { defineConfig } from 'vite';
import { cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const source = fileURLToPath(new URL('./dist/', import.meta.url));
const output = fileURLToPath(new URL('./build/', import.meta.url));
export default defineConfig({
  root: source,
  publicDir: false,
  server: { host: '127.0.0.1', port: 4173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  build: {
    outDir: output,
    emptyOutDir: true,
    rollupOptions: { input: fileURLToPath(new URL('./scripts/static-entry.js', import.meta.url)) }
  },
  plugins: [{
    name: 'preserve-journal-static-files',
    async closeBundle() {
      // Keep classic script order and original asset paths; never rebuild or erase dist.
      await cp(source, output, { recursive: true });
    }
  }]
});
