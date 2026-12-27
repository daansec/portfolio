import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { labSchema, projectSchema, writeupSchema } from '@/lib/schemas';

// Os testes usam conteúdo fictício, separado do conteúdo real.
const base = process.env['CONTENT_DIR'] ?? './src/content';

/** Arquivos que começam com "_" são modelos e ficam de fora. */
const markdown = (folder: string) =>
  glob({ pattern: '**/[^_]*.md', base: `${base}/${folder}` });

export const collections = {
  projects: defineCollection({ loader: markdown('projects'), schema: projectSchema }),
  labs: defineCollection({ loader: markdown('labs'), schema: labSchema }),
  writeups: defineCollection({ loader: markdown('writeups'), schema: writeupSchema }),
};
