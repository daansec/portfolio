import { z } from 'astro/zod';

const tag = z
  .string()
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    'Use minúsculas, sem acento nem espaço: "active-directory"',
  );

const httpsUrl = z.url({
  protocol: /^https$/,
  error: 'Use um endereço completo com https://',
});

const difficulty = z.enum(['easy', 'medium', 'hard']);

const common = {
  title: z.string().min(1).max(80),
  summary: z.string().min(1).max(160),
  publishedAt: z.date('Use uma data como 2026-12-26, sem aspas'),
  updatedAt: z.date('Use uma data como 2026-12-26, sem aspas').optional(),
  tags: z.array(tag).max(6).default([]),
  /** Rascunho por padrão: publicar exige escrever "draft: false". */
  draft: z.boolean().default(true),
};

// strictObject recusa campos desconhecidos e assim pega erros de digitação.
export const projectSchema = z.strictObject({
  ...common,
  status: z.enum(['active', 'completed', 'archived']),
  role: z.string().min(1),
  stack: z.array(z.string().min(1)).min(1),
  repoUrl: httpsUrl.optional(),
  demoUrl: httpsUrl.optional(),
  featured: z.boolean().default(false),
});

export const labSchema = z.strictObject({
  ...common,
  category: z.enum(['network', 'blue-team', 'red-team', 'cloud', 'linux']),
  difficulty,
  environment: z.array(z.string().min(1)).min(1),
  objectives: z.array(z.string().min(1)).min(1),
});

export const writeupSchema = z.strictObject({
  ...common,
  platform: z.string().min(1),
  category: z.string().min(1),
  difficulty,
  disclosure: z.enum(['retired', 'authorized', 'own-lab'], {
    error: 'Obrigatório. Diga por que pode ser publicado: retired, authorized ou own-lab',
  }),
  tools: z.array(z.string().min(1)).default([]),
});
