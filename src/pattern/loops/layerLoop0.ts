import { MethodNames } from '../../modelDefinition/types/methodSemantics';
import { LayerLoop } from './types';

const wave = (u: number) => 0.5 - 0.5 * Math.cos(2 * Math.PI * u);
/** runs the waves faster in the middle of the loop and slower at the ends */
const warp = (u: number) => u - (0.8 * Math.sin(2 * Math.PI * u)) / (2 * Math.PI);
/** makes the waves taller in the middle of the loop */
const swell = (u: number) => 0.35 + 0.65 * wave(u);

/** Links refer to this loop. Never change it, add a new one instead */
export const layerLoop0: LayerLoop = {
  contrast: 0.72,
  lowScales: [1.2, 1.8, 1.65],
  centerReach: [2.6, 7.8, 13],
  // every wave goes up and down a whole number of times, so the end of the loop is its start
  settings: {
    complexity: (u) => wave(3 * warp(u)) * swell(u),
    intensity: (u) => 0.25 + 0.75 * wave(5 * warp(u)) * swell(u),
    distortion: (u) => wave(7 * warp(u)) * swell(u),
    misalignment: (u) => wave(3 * u) * swell(u),
  },
  presets: [
    [
      { method: MethodNames.SchwarzP, octaves: 0.4, rotation: [0.5, 0, 0.8], stretch: [0.4, -0.4], center: [1, 0.6] },
      { method: MethodNames.SchwarzP, octaves: 0.3, rotation: [0, 0.4, 0], stretch: [0, 0.3], center: [-1.5, 1] },
      { method: MethodNames.Neovius, octaves: 0.1, rotation: [0.2, 0, 0], stretch: [0, 0], center: [0.5, -1] },
    ],
    [
      { method: MethodNames.Gyroid, octaves: 1.3, rotation: [0.3, 0.9, 0.6], stretch: [0.7, -0.3], center: [-2.4, 1.6] },
      { method: MethodNames.SchwarzD, octaves: 0.9, rotation: [0.8, 0, -0.5], stretch: [-0.4, 0.4], center: [1.8, 2.2] },
      { method: MethodNames.Neovius, octaves: 0.9, rotation: [0, 0.5, 0.4], stretch: [0.3, 0], center: [-1, -2] },
    ],
    [
      { method: MethodNames.SchwarzD, octaves: 0.5, rotation: [-0.7, 0.5, 1], stretch: [-0.6, 0.8], center: [2.6, -1.8] },
      { method: MethodNames.Neovius, octaves: 0.1, rotation: [0.3, -0.6, -0.9], stretch: [0.7, -0.2], center: [-2.6, -1.2] },
      { method: MethodNames.Gyroid, octaves: 0.2, rotation: [0.6, 0, 0.9], stretch: [-0.3, 0.5], center: [2, 1.5] },
    ],
    [
      { method: MethodNames.Gyroid, octaves: 1.2, rotation: [-1, -0.3, 0.5], stretch: [-0.8, 0.5], center: [-1.6, -2.8] },
      { method: MethodNames.SchwarzP, octaves: 0.6, rotation: [-0.4, -0.8, -0.4], stretch: [0.6, -0.7], center: [3, 0.8] },
      { method: MethodNames.SchwarzD, octaves: 0.6, rotation: [0.8, -0.5, 0.6], stretch: [-0.6, 0.6], center: [-2.4, 2.4] },
    ],
    [
      { method: MethodNames.Perlin, octaves: 0.3, rotation: [-0.4, -0.9, -0.3], stretch: [0.9, -0.6], center: [3, 2] },
      { method: MethodNames.SchwarzD, octaves: 0.2, rotation: [-0.8, 0.2, 0.4], stretch: [-0.5, 0.3], center: [-1, -3] },
      { method: MethodNames.Gyroid, octaves: 0.3, rotation: [0, -0.8, -0.4], stretch: [0.4, -0.4], center: [2.6, -1.6] },
    ],
    [
      { method: MethodNames.SchwarzD, octaves: 1.6, rotation: [0.4, -0.6, -0.6], stretch: [0.5, 0.3], center: [-2.8, 0.8] },
      { method: MethodNames.Gyroid, octaves: 1, rotation: [-0.3, 0.7, 0.5], stretch: [-0.2, -0.5], center: [1.6, 2.6] },
      { method: MethodNames.SchwarzP, octaves: 0.6, rotation: [-0.5, 0, -0.3], stretch: [0.2, 0.2], center: [-2, -1.4] },
    ],
  ],
  // prettier-ignore
  pace: [
    0, 5.5, 8.12, 10.22, 12.01, 13.55, 15.16, 17.01, 19.09, 20.78, 22.26, 23.71, 25.16, 26.66, 28.47,
    30, 31.47, 33.46, 34.91, 36.17, 37.72, 39.18, 40.4, 41.58, 42.76, 43.84, 44.89, 45.98, 47.1, 48.31,
    49.67, 51.06, 52.32, 53.5, 54.69, 55.82, 56.95, 58.23, 59.49, 60.78, 62.1, 63.44, 64.82, 66.29, 67.91,
    69.49, 71.05, 72.63, 74.26, 75.78, 77.31, 78.89, 80.63, 82.46, 84.29, 85.95, 87.57, 89.15, 91.1, 94.09,
    100,
  ],
};
