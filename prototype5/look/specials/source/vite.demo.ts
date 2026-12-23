import { defineConfig } from 'vite';
export default defineConfig({ base: './', publicDir: false, server: { fs: { allow: ['..'] } }, build: { outDir: 'out-demo', emptyOutDir: true, rollupOptions: { input: 'specials.html' } } });
