/** Matemática do globo: sem DOM, para poder ser testada isoladamente. */

export type LonLat = readonly [lon: number, lat: number];

const RAD = Math.PI / 180;

/** Ponto na esfera de raio 1. Com lon 0 e lat 0, z aponta para quem olha. */
export function toVector([lon, lat]: LonLat): [number, number, number] {
  const ring = Math.cos(lat * RAD);
  return [ring * Math.sin(lon * RAD), Math.sin(lat * RAD), ring * Math.cos(lon * RAD)];
}

export interface Camera {
  sinLon: number;
  cosLon: number;
  sinLat: number;
  cosLat: number;
}

/** Câmera olhando para o ponto informado, em graus. */
export function lookAt(lon: number, lat: number): Camera {
  return {
    sinLon: Math.sin(lon * RAD),
    cosLon: Math.cos(lon * RAD),
    sinLat: Math.sin(lat * RAD),
    cosLat: Math.cos(lat * RAD),
  };
}

/** Projeta `points` (x, y, z em sequência) em `out`. z > 0 é o lado visível. */
export function project(points: Float32Array, camera: Camera, out: Float32Array): void {
  const { sinLon, cosLon, sinLat, cosLat } = camera;
  for (let i = 0; i < points.length; i += 3) {
    const x = points[i] ?? 0;
    const y = points[i + 1] ?? 0;
    const z = points[i + 2] ?? 0;
    const depth = x * sinLon + z * cosLon;
    out[i] = x * cosLon - z * sinLon;
    out[i + 1] = y * cosLat - depth * sinLat;
    out[i + 2] = y * sinLat + depth * cosLat;
  }
}

/** Curva suave sobre a esfera que passa por todos os pontos (Catmull-Rom). */
export function smoothPath(route: readonly LonLat[], stepDegrees = 1.5): Float32Array {
  const nodes = route.map(toVector);
  const out: number[] = [];
  const last = nodes.length - 1;

  for (let i = 0; i < last; i++) {
    const b = nodes[i];
    const c = nodes[i + 1];
    if (!b || !c) continue;
    const a = nodes[i - 1] ?? b;
    const d = nodes[i + 2] ?? c;
    const chord = Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]);
    const steps = Math.max(2, Math.ceil(chord / (stepDegrees * RAD)));

    for (let s = i === 0 ? 0 : 1; s <= steps; s++) {
      const t = s / steps;
      const point = [0, 1, 2].map((k) => {
        const [p0 = 0, p1 = 0, p2 = 0, p3 = 0] = [a[k], b[k], c[k], d[k]];
        return (
          0.5 *
          (2 * p1 +
            (p2 - p0) * t +
            (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
            (3 * p1 - p0 - 3 * p2 + p3) * t * t * t)
        );
      });
      const length = Math.hypot(...point);
      out.push(...point.map((value) => value / length));
    }
  }
  return new Float32Array(out);
}

/** Centros da grade de área quase igual usada no mapa de terra. */
export function gridCenters(step: number): LonLat[] {
  const centers: LonLat[] = [];
  for (let row = 0; row < 180 / step; row++) {
    const lat = 90 - (row + 0.5) * step;
    const columns = Math.max(1, Math.round((360 / step) * Math.cos(lat * RAD)));
    for (let column = 0; column < columns; column++) {
      centers.push([-180 + ((column + 0.5) * 360) / columns, lat]);
    }
  }
  return centers;
}

/** Lê uma máscara de bits em base64: devolve os índices ligados. */
export function readMask(base64: string): number[] {
  const indices: number[] = [];
  [...atob(base64)].forEach((char, byte) => {
    const value = char.charCodeAt(0);
    for (let bit = 0; bit < 8; bit++) {
      if (value & (1 << bit)) indices.push(byte * 8 + bit);
    }
  });
  return indices;
}
