import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { projectSchema, writeupSchema } from '@/lib/schemas';

const project = {
  title: 'Projeto',
  summary: 'Resumo',
  publishedAt: new Date('2026-01-01'),
  status: 'active',
  role: 'Autor',
  stack: ['Python'],
};

const writeup = {
  title: 'Writeup',
  summary: 'Resumo',
  publishedAt: new Date('2026-01-01'),
  platform: 'Lab',
  category: 'Web',
  difficulty: 'easy',
  disclosure: 'own-lab',
};

describe('schemas', () => {
  it('trata conteúdo sem "draft" como rascunho', () => {
    expect(projectSchema.parse(project).draft).toBe(true);
  });

  it('exige justificar a publicação de writeups', () => {
    expect(writeupSchema.safeParse(writeup).success).toBe(true);
    expect(writeupSchema.safeParse({ ...writeup, disclosure: undefined }).success).toBe(
      false,
    );
  });

  it.each([
    ['campo com erro de digitação', { feature: true }],
    ['link sem https', { repoUrl: 'http://example.com' }],
    ['link com javascript:', { repoUrl: 'javascript:alert(1)' }],
    ['tag com espaço ou acento', { tags: ['Segurança Web'] }],
    ['data como texto', { publishedAt: '26/12/2026' }],
    ['resumo longo demais', { summary: 'a'.repeat(161) }],
  ])('recusa %s', (_, change) => {
    expect(projectSchema.safeParse({ ...project, ...change }).success).toBe(false);
  });

  it.each(['projects', 'labs', 'writeups'])(
    'o modelo de %s começa como rascunho',
    (folder) => {
      expect(readFileSync(`src/content/${folder}/_modelo.md`, 'utf8')).toMatch(
        /^draft: true/m,
      );
    },
  );
});
