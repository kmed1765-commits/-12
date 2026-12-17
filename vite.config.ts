import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {viteSingleFile} from 'vite-plugin-singlefile';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      viteSingleFile(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const distIndex = path.resolve(distDir, 'index.html');
          const distSingleOut = path.resolve(distDir, 'chisikchango.html');
          const singleHtmlOut = path.resolve(__dirname, 'chisikchango.html');
          const docsDir = path.resolve(__dirname, 'docs');
          if (fs.existsSync(distIndex)) {
            const html = fs
              .readFileSync(distIndex, 'utf-8')
              .replace(/<script type="module" crossorigin>/g, '<script type="module">');
            fs.writeFileSync(distIndex, html, 'utf-8');
            fs.writeFileSync(distSingleOut, html, 'utf-8');
            fs.writeFileSync(singleHtmlOut, html, 'utf-8');
            fs.mkdirSync(docsDir, {recursive: true});
            fs.writeFileSync(path.resolve(docsDir, 'index.html'), html, 'utf-8');
            fs.writeFileSync(path.resolve(docsDir, 'chisikchango.html'), html, 'utf-8');
            fs.writeFileSync(path.resolve(docsDir, '.nojekyll'), '');
          }
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(path.resolve(distDir, '.nojekyll'), '');
          }
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'serve-single-html',
        configureServer(server) {
          server.middlewares.use('/chisikchango.html', (_req, res, next) => {
            const singlePath = path.resolve(__dirname, 'chisikchango.html');
            if (!fs.existsSync(singlePath)) {
              return next();
            }
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(fs.readFileSync(singlePath));
          });
        },
      },
    ],
    build: {
      assetsInlineLimit: 100 * 1024 * 1024,
      cssCodeSplit: false,
    },
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
