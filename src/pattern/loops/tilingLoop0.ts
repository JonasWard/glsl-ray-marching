import { MethodNames } from '../../modelDefinition/types/methodSemantics';
import { TilingLoop } from './types';
import { rise, wave } from './waves';

/** Links refer to this loop. Never change it, add a new one instead */
export const tilingLoop0: TilingLoop = {
  sizes: [1.6, 25.6],
  // starts and ends without any tiling. Tiles start out larger than the view, so they seem to come in from outside
  settings: {
    strength: (u) => rise(u, 0.07),
    size: (u) => 1 - rise(u, 0.2) * (0.42 + 0.3 * wave(3 * u)),
    distortion: (u) => rise(u, 0.25) * wave(4 * u + 0.12),
  },
  presets: [
    { method: MethodNames.SineTile, octaves: [0, 0], rotation: 0, stretch: 0.1 },
    { method: MethodNames.SineTile, octaves: [0.3, -0.2], rotation: 0.5, stretch: 0.5 },
    { method: MethodNames.AlternatingMoldus, octaves: [-0.2, 0.2], rotation: -0.4, stretch: -0.4 },
    { method: MethodNames.Complex, octaves: [0, 0], rotation: 0.8, stretch: 0.3 },
    { method: MethodNames.AlternatingMoldus, octaves: [0.2, -0.3], rotation: 0.2, stretch: -0.6 },
    { method: MethodNames.CosineTile, octaves: [-0.3, 0.3], rotation: -0.7, stretch: 0.5 },
    { method: MethodNames.AlternatingMoldus, octaves: [0.3, 0.1], rotation: -0.3, stretch: -0.3 },
  ],
  // prettier-ignore
  pace: [
    0, 2.64, 4.47, 6.66, 9.23, 11.09, 12.85, 14.72, 16.76, 19.4, 22.06, 24.83, 27.82, 31.56,
    35.28, 38.51, 41.2, 43.69, 46.35, 49.65, 52.73, 55.64, 58.3, 60.45, 62.26, 64.02, 65.77, 67.64,
    69.89, 72.09, 74.06, 75.92, 77.89, 80.22, 82.47, 84.64, 87.06, 90.03, 93.12, 97, 100,
  ],
};
