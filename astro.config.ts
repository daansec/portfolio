import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import type { AstroIntegration } from 'astro';
import { defineConfig } from 'astro/config';
import { site } from './src/config/site.ts';

// Os testes geram um site à parte, com conteúdo fictício.
const testing = process.env['CONTENT_DIR'] !== undefined;

/** Páginas internas de revisão visual: existem no ambiente local, nunca no site publicado. */
const styleguide: AstroIntegration = {
  name: 'styleguide',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command !== 'dev' && !testing) return;
      injectRoute({
        pattern: '/styleguide',
        entrypoint: './src/styleguide/components.astro',
      });
      injectRoute({
        pattern: '/styleguide/article',
        entrypoint: './src/styleguide/article.astro',
      });
    },
  },
};

export default defineConfig({
  outDir: testing ? './dist-test' : './dist',
  cacheDir: testing ? './node_modules/.astro-test' : './node_modules/.astro',
  site: site.url,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({ filter: (page) => !page.includes('/styleguide/') }),
    styleguide,
  ],
  markdown: { syntaxHighlight: 'prism' },
  // A CSP não permite nada inline, então CSS e scripts sempre viram arquivos.
  build: { inlineStylesheets: 'never' },
  vite: {
    plugins: [tailwindcss()],
    build: { assetsInlineLimit: 0 },
  },
});
