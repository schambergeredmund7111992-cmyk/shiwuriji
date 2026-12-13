import { defineConfig } from 'vite';
import { cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { relative, sep } from 'node:path';
const source = fileURLToPath(new URL('./dist/', import.meta.url));
const output = fileURLToPath(new URL('./build/', import.meta.url));
const assetPrefix = '/schambergeredmund7111992-cmyk/shiwuriji/ac38c044a466b1925761b018548c301291584a79/dist';
const remote = ['assets', 'model', 'vendor/ort-wasm-simd-threaded.wasm'];
const proxy = Object.fromEntries(remote.map(path => ['/' + path, {
  target: 'https://raw.githubusercontent.com', changeOrigin: true,
  rewrite: path => assetPrefix + path
}]));
export default defineConfig({
  root: source,
  publicDir: false,
  server: { host: '127.0.0.1', port: 4173, strictPort: true, proxy },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true, proxy },
  build: {
    outDir: output, emptyOutDir: true,
    rollupOptions: { input: fileURLToPath(new URL('./scripts/static-entry.js', import.meta.url)) }
  },
  plugins: [{
    name: 'journal-small-deployment',
    async closeBundle() {
      // Retain classic scripts unchanged. Public resources are proxied by Vercel.
      await cp(source, output, { recursive: true, filter: path => {
        const rel = relative(source, path).split(sep).join('/');
        return !remote.some(p => rel === p || rel.startsWith(p + '/')) && rel !== 'source.tar.gz';
      }});
    }
  }]
});
