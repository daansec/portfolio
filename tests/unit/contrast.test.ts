import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/tokens.css', 'utf8');

function token(name: string): string {
  const hex = new RegExp(`--color-${name}: (#[0-9a-f]{6});`).exec(css)?.[1];
  if (!hex) throw new Error(`Token ausente: ${name}`);
  return hex;
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const la = luminance(token(a));
  const lb = luminance(token(b));
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

describe('contraste WCAG AA', () => {
  const texts = ['text', 'muted', 'accent', 'accent-hover', 'warning', 'danger'];
  const surfaces = ['bg', 'surface', 'surface-raised'];

  it.each(texts.flatMap((t) => surfaces.map((s) => [t, s] as const)))(
    'texto %s sobre %s: 4,5:1',
    (text, surface) => {
      expect(contrast(text, surface)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('borda de controle: 3:1', () => {
    expect(contrast('border-strong', 'bg')).toBeGreaterThanOrEqual(3);
    expect(contrast('border-strong', 'surface')).toBeGreaterThanOrEqual(3);
  });
});
