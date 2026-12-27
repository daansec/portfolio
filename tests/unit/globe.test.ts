import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cables, stations } from '@/scripts/globe/cables';
import {
  gridCenters,
  lookAt,
  project,
  readMask,
  smoothPath,
  toVector,
} from '@/scripts/globe/geo';
import { brazilMask, landMask, landStep } from '@/scripts/globe/land';
import { palette } from '@/scripts/globe/palette';

describe('projeção', () => {
  it('coloca no centro o ponto para onde a câmera olha', () => {
    const out = new Float32Array(3);
    project(new Float32Array(toVector([-46, -24])), lookAt(-46, -24), out);
    expect(out[0]).toBeCloseTo(0);
    expect(out[1]).toBeCloseTo(0);
    expect(out[2]).toBeCloseTo(1);
  });

  it('põe o leste à direita e o norte em cima', () => {
    const out = new Float32Array(6);
    project(
      new Float32Array([...toVector([10, 0]), ...toVector([0, 10])]),
      lookAt(0, 0),
      out,
    );
    expect(out[0]).toBeGreaterThan(0);
    expect(out[4]).toBeGreaterThan(0);
  });
});

describe('mapa', () => {
  const centers = gridCenters(landStep);
  const near = (mask: string, lon: number, lat: number) =>
    readMask(mask).some((index) => {
      const [x = 999, y = 999] = centers[index] ?? [];
      return Math.abs(x - lon) < 1.5 && Math.abs(y - lat) < 1.5;
    });

  it('cobre a proporção real de terra do planeta', () => {
    const share = readMask(landMask).length / centers.length;
    expect(share).toBeGreaterThan(0.27);
    expect(share).toBeLessThan(0.31);
  });

  it('acerta terra, mar e Brasil', () => {
    expect(near(landMask, -47.9, -15.8)).toBe(true);
    expect(near(brazilMask, -47.9, -15.8)).toBe(true);
    expect(near(landMask, 2.3, 47)).toBe(true);
    expect(near(brazilMask, -64, -34)).toBe(false);
    expect(near(landMask, -30, 30)).toBe(false);
  });
});

describe('cabos', () => {
  it.each(cables)('$name começa e termina em um ponto de chegada', ({ route }) => {
    const places = stations.map(({ at }) => at.join());
    expect(places).toContain(route[0]?.join());
    expect(places).toContain(route.at(-1)?.join());
  });

  it('mantém o traçado na superfície do globo', () => {
    for (const { route } of cables) {
      const path = smoothPath(route);
      for (let i = 0; i < path.length; i += 3) {
        expect(Math.hypot(path[i] ?? 0, path[i + 1] ?? 0, path[i + 2] ?? 0)).toBeCloseTo(
          1,
          4,
        );
      }
    }
  });
});

it('a imagem estática continua leve', () => {
  expect(gzipSync(readFileSync('public/globo.svg')).length).toBeLessThan(15_000);
});

it('as cores do globo são as do site', () => {
  const tokens = readFileSync('src/styles/tokens.css', 'utf8');
  const names = {
    surface: 'surface',
    border: 'border',
    line: 'border-strong',
    accent: 'accent',
    bright: 'accent-hover',
    text: 'text',
  } as const;
  for (const [key, token] of Object.entries(names)) {
    expect(tokens).toContain(`--color-${token}: ${palette[key as keyof typeof names]};`);
  }
});
