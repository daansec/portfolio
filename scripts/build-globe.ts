/**
 * Gera os dados do globo a partir do Natural Earth 1:50m (domínio público).
 * Só precisa rodar de novo se o mapa ou a grade mudarem:
 *
 *   npm pack world-atlas@2 && tar xzf world-atlas-*.tgz
 *   node scripts/build-globe.ts package/countries-50m.json
 *
 * Escreve src/scripts/globe/land.ts e public/globo.svg (a versão estática).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { cables, stations } from '../src/scripts/globe/cables.ts';
import {
  gridCenters,
  lookAt,
  project,
  smoothPath,
  toVector,
  type LonLat,
} from '../src/scripts/globe/geo.ts';

const STEP = 1.5;
const BRAZIL = '076';

interface Topology {
  transform: { scale: [number, number]; translate: [number, number] };
  arcs: [number, number][][];
  objects: {
    countries: {
      geometries: { id?: string; type: string; arcs: number[][] | number[][][] }[];
    };
  };
}

const source = process.argv[2];
if (!source) throw new Error('Informe o caminho de countries-50m.json.');
const topology = JSON.parse(readFileSync(source, 'utf8')) as Topology;
const { scale, translate } = topology.transform;

const arcs = topology.arcs.map((arc) => {
  let x = 0;
  let y = 0;
  return arc.map(([dx, dy]): LonLat => {
    x += dx;
    y += dy;
    return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
  });
});

const ringOf = (indices: number[]): LonLat[] =>
  indices.flatMap((index) =>
    index < 0 ? [...(arcs[~index] ?? [])].reverse() : (arcs[index] ?? []),
  );

function inside(ring: LonLat[], [x, y]: LonLat): boolean {
  let hit = false;
  ring.forEach(([ax, ay], i) => {
    const [bx, by] = ring.at(i - 1) ?? [0, 0];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  });
  return hit;
}

const rings = topology.objects.countries.geometries.flatMap(({ id, type, arcs }) =>
  (type === 'Polygon' ? [arcs as number[][]] : (arcs as number[][][])).flatMap(
    (polygon) =>
      polygon.map((indices) => {
        const ring = ringOf(indices);
        const lats = ring.map(([, lat]) => lat);
        return {
          brazil: id === BRAZIL,
          ring,
          min: Math.min(...lats),
          max: Math.max(...lats),
        };
      }),
  ),
);

/** Regra par-ímpar por país: os lagos e enclaves são furos. */
function covered(point: LonLat, onlyBrazil: boolean): boolean {
  let count = 0;
  for (const { brazil, ring, min, max } of rings) {
    if (onlyBrazil && !brazil) continue;
    if (point[1] >= min && point[1] <= max && inside(ring, point)) count++;
  }
  return count % 2 === 1;
}

const centers = gridCenters(STEP);
function mask(onlyBrazil: boolean): string {
  const bytes = Buffer.alloc(Math.ceil(centers.length / 8));
  centers.forEach((center, index) => {
    if (covered(center, onlyBrazil)) {
      const byte = index >> 3;
      bytes[byte] = (bytes[byte] ?? 0) | (1 << (index & 7));
    }
  });
  return bytes.toString('base64');
}

const land = mask(false);
const brazil = mask(true);
writeFileSync(
  'src/scripts/globe/land.ts',
  `// Gerado por scripts/build-globe.ts a partir do Natural Earth (domínio público).
export const landStep = ${String(STEP)};
export const landMask =
  '${land}';
export const brazilMask =
  '${brazil}';
`,
);

// Versão estática: mesma vista em que a animação começa.
const camera = lookAt(-38, 4);
const R = 290;
const at = (points: Float32Array) => {
  const out = new Float32Array(points.length);
  project(points, camera, out);
  return Array.from({ length: out.length / 3 }, (_, i) => ({
    x: Math.round(300 + (out[i * 3] ?? 0) * R),
    y: Math.round(300 - (out[i * 3 + 1] ?? 0) * R),
    z: out[i * 3 + 2] ?? 0,
  }));
};
const isLand = Buffer.from(land, 'base64');
const dots = at(
  new Float32Array(
    centers
      .filter((_, i) => ((isLand[i >> 3] ?? 0) >> (i & 7)) & 1)
      .flatMap((center) => toVector(center)),
  ),
)
  .filter(({ z }) => z > 0.05)
  .map(({ x, y }) => `M${String(x)} ${String(y)}h0`)
  .join('');
const lines = cables
  .map(({ route }) => {
    let drawing = false;
    return at(smoothPath(route, 4))
      .map(({ x, y, z }) => {
        if (z < 0.05) {
          drawing = false;
          return '';
        }
        const command = drawing ? 'L' : 'M';
        drawing = true;
        return `${command}${String(x)} ${String(y)}`;
      })
      .join('');
  })
  .join('');
const marks = at(new Float32Array(stations.flatMap((station) => toVector(station.at))))
  .filter(({ z }) => z > 0.05)
  .map(({ x, y }) => `M${String(x)} ${String(y)}h0`)
  .join('');
writeFileSync(
  'public/globo.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" fill="none" stroke-linecap="round"><circle cx="300" cy="300" r="${String(R)}" stroke="#30363d"/><path stroke="#3fb950" stroke-opacity=".6" stroke-width="3.4" d="${dots}"/><path stroke="#56d364" stroke-width="1.3" d="${lines}"/><path stroke="#e6edf3" stroke-width="6" d="${marks}"/></svg>\n`,
);
console.log(`${String(centers.length)} células na grade.`);
