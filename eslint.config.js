import astro from 'eslint-plugin-astro';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores([
    'dist/',
    'dist-test/',
    '.astro/',
    'test-results/',
    'playwright-report/',
  ]),
  tseslint.configs.strict,
  astro.configs.recommended,
  astro.configs['jsx-a11y-strict'],
  {
    files: ['**/*.astro'],
    rules: {
      'astro/no-set-html-directive': 'error',
      // Blocos com rolagem horizontal precisam receber foco do teclado.
      'astro/jsx-a11y/no-noninteractive-tabindex': [
        'error',
        { tags: ['main'], roles: ['region', 'tabpanel'] },
      ],
    },
  },
);
