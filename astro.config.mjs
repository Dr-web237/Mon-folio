// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // TODO: replace with your production domain (used for canonical URLs & OG tags).
  site: 'https://andre-ekoumou.dev',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    // Emit CSS as external files so a strict Content-Security-Policy can be enforced.
    inlineStylesheets: 'never',
  },
  markdown: {
    syntaxHighlight: {
      type: 'shiki',
      // ```mermaid fences are left un-highlighted; components/Mermaid.astro renders them as SVG.
      excludeLangs: ['mermaid'],
    },
    shikiConfig: {
      theme: 'github-dark-dimmed',
      wrap: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Never inline assets as data: URIs or inline scripts (CSP: script-src 'self').
      assetsInlineLimit: 0,
      // Mermaid's lazy chunks are large but only load on diagram pages, on demand.
      chunkSizeWarningLimit: 1600,
    },
  },
});
