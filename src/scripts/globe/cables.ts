import type { LonLat } from './geo';

/**
 * Cabos submarinos reais. Os pontos de chegada seguem as fontes abaixo; o trajeto
 * no mar é aproximado, desenhado para contornar os continentes.
 *
 * Fontes (consultadas em 27/12/2026):
 * - EllaLink:    https://www.submarinenetworks.com/en/systems/trans-atlantic/ellalink
 * - SACS:        https://submarinenetworks.com/en/systems/brazil-africa/sacs
 * - Monet:       https://www.submarinenetworks.com/en/systems/brazil-us/cota
 * - Seabras-1:   https://submarinenetworks.com/en/systems/brazil-us/seabras-1
 * - Firmina:     https://submarinenetworks.com/en/systems/brazil-us/firmina
 * - MAREA:       https://www.submarinenetworks.com/en/systems/trans-atlantic/marea
 * - Equiano:     https://techblog.comsoc.org/tag/subsea-cable/page/2
 * - IMEWE:       https://submarinenetworks.com/en/systems/asia-europe-africa/imewe
 * - FASTER:      https://www.submarinenetworks.com/en/systems/trans-pacific/faster
 * - INDIGO West: https://www.submarinenetworks.com/en/systems/asia-australia/indigo
 */

const fortaleza: LonLat = [-38.5, -3.72];
const praiaGrande: LonLat = [-46.4, -24.01];
const lagos: LonLat = [3.42, 6.42];

export interface Cable {
  name: string;
  /** Chega ao Brasil: aparece com destaque. */
  brazil: boolean;
  /** Do primeiro ao último ponto de chegada, com desvios pelo mar. */
  route: readonly LonLat[];
}

export const cables: readonly Cable[] = [
  {
    name: 'EllaLink',
    brazil: true,
    route: [fortaleza, [-33, 1], [-27, 14], [-20, 30], [-12, 37], [-8.87, 37.95]],
  },
  {
    name: 'SACS',
    brazil: true,
    route: [fortaleza, [-31, -3], [-15, -6], [2, -8.5], [13.2, -9.55]],
  },
  {
    name: 'Monet (norte)',
    brazil: true,
    route: [[-80.08, 26.36], [-75, 27], [-63, 21], [-49, 10], [-41, 1], fortaleza],
  },
  {
    name: 'Monet (sul)',
    brazil: true,
    route: [fortaleza, [-34, -4.5], [-33, -9], [-37, -18], [-40, -24], praiaGrande],
  },
  {
    name: 'Seabras-1',
    brazil: true,
    route: [
      praiaGrande,
      [-39, -26],
      [-32, -16],
      [-30, -4],
      [-39, 9],
      [-55, 25],
      [-68, 36],
      [-74.03, 40.16],
    ],
  },
  {
    name: 'Firmina',
    brazil: true,
    route: [
      [-56.7, -36.5],
      [-54.95, -34.97],
      [-49, -29],
      praiaGrande,
      [-41, -25],
      [-34.5, -17],
      [-31.5, -6],
      [-41, 6],
      [-58, 22],
      [-71, 30.5],
      [-78.89, 33.69],
    ],
  },
  {
    name: 'MAREA',
    brazil: false,
    route: [
      [-75.98, 36.85],
      [-60, 39.5],
      [-35, 43.5],
      [-12, 45],
      [-2.99, 43.38],
    ],
  },
  {
    name: 'Equiano (norte)',
    brazil: false,
    route: [[-9.1, 38.44], [-13, 34], [-19.5, 25], [-20, 14], [-14, 5], [-3, 2.5], lagos],
  },
  {
    name: 'Equiano (sul)',
    brazil: false,
    route: [lagos, [2.5, 1], [5, -10], [9, -24], [18.44, -33.72]],
  },
  {
    name: 'IMEWE',
    brazil: false,
    route: [
      [72.83, 19.07],
      [64, 17],
      [53, 13],
      [45, 12],
      [42.8, 13.2],
      [40, 17.5],
      [37, 23],
      [34, 27.5],
      [32.5, 30],
      [31, 32.3],
      [23, 34.3],
      [14, 36],
      [11, 37.8],
      [7, 39],
      [5.37, 43.29],
    ],
  },
  {
    name: 'FASTER',
    brazil: false,
    route: [
      [-124.41, 43.12],
      [-142, 47],
      [-168, 48],
      [172, 45],
      [153, 39],
      [139.95, 34.9],
      [138.4, 33.8],
      [136.9, 34.27],
    ],
  },
  {
    name: 'INDIGO West',
    brazil: false,
    route: [
      [103.99, 1.39],
      [106.8, -2.5],
      [106.2, -5.3],
      [104.6, -6.8],
      [104.5, -13],
      [109.5, -25],
      [115.75, -31.93],
    ],
  },
];

/** Pontos de chegada em terra que recebem um marcador. */
export const stations: readonly { at: LonLat; brazil: boolean }[] = [
  { at: fortaleza, brazil: true },
  { at: praiaGrande, brazil: true },
  { at: [-8.87, 37.95], brazil: false },
  { at: [-9.1, 38.44], brazil: false },
  { at: [13.2, -9.55], brazil: false },
  { at: [-80.08, 26.36], brazil: false },
  { at: [-74.03, 40.16], brazil: false },
  { at: [-78.89, 33.69], brazil: false },
  { at: [-54.95, -34.97], brazil: false },
  { at: [-56.7, -36.5], brazil: false },
  { at: [-75.98, 36.85], brazil: false },
  { at: [-2.99, 43.38], brazil: false },
  { at: lagos, brazil: false },
  { at: [18.44, -33.72], brazil: false },
  { at: [72.83, 19.07], brazil: false },
  { at: [5.37, 43.29], brazil: false },
  { at: [-124.41, 43.12], brazil: false },
  { at: [139.95, 34.9], brazil: false },
  { at: [136.9, 34.27], brazil: false },
  { at: [103.99, 1.39], brazil: false },
  { at: [115.75, -31.93], brazil: false },
];
