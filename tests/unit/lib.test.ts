import { describe, expect, it } from 'vitest';
import { toIsoDate } from '@/lib/dates';
import { isActive, toCrumbs } from '@/lib/path';

describe('toCrumbs', () => {
  it('devolve lista vazia na Home', () => {
    expect(toCrumbs('/')).toEqual([]);
  });

  it('monta um link para cada nível', () => {
    expect(toCrumbs('/writeups/exemplo/')).toEqual([
      { label: 'writeups', href: '/writeups/' },
      { label: 'exemplo', href: '/writeups/exemplo/' },
    ]);
  });
});

describe('isActive', () => {
  it('marca a seção nas páginas filhas', () => {
    expect(isActive('/labs/rede/', '/labs/')).toBe(true);
  });

  it('não marca outra seção nem a Home', () => {
    expect(isActive('/labs/', '/projects/')).toBe(false);
    expect(isActive('/', '/labs/')).toBe(false);
  });
});

it('toIsoDate usa UTC', () => {
  expect(toIsoDate(new Date('2026-12-26T00:00:00Z'))).toBe('2026-12-26');
});
