import { describe, expect, it } from 'vitest';
import { entryUrl, groupByTag, readingMinutes, selectVisible } from '@/lib/entries';

const entry = (id: string, date: string, draft = false, tags: string[] = []) => ({
  id,
  collection: 'labs',
  data: { title: id, publishedAt: new Date(date), draft, tags },
});

describe('selectVisible', () => {
  const entries = [
    entry('antigo', '2026-01-01'),
    entry('rascunho', '2026-03-01', true),
    entry('novo', '2026-02-01'),
  ];

  it('esconde rascunhos e ordena do mais novo ao mais antigo', () => {
    expect(selectVisible(entries, false).map(({ id }) => id)).toEqual(['novo', 'antigo']);
  });

  it('mostra rascunhos em desenvolvimento', () => {
    expect(selectVisible(entries, true)).toHaveLength(3);
  });
});

it('groupByTag ordena as tags e não repete conteúdo', () => {
  const a = entry('a', '2026-01-01', false, ['web', 'linux', 'web']);
  const b = entry('b', '2026-01-01', false, ['linux']);
  expect(groupByTag([a, b])).toEqual([
    ['linux', [a, b]],
    ['web', [a]],
  ]);
});

it('entryUrl termina com barra', () => {
  expect(entryUrl(entry('rede', '2026-01-01'))).toBe('/labs/rede/');
});

it('readingMinutes nunca é zero', () => {
  expect(readingMinutes('')).toBe(1);
  expect(readingMinutes('palavra '.repeat(600))).toBe(3);
});
