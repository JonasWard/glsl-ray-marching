import { MethodNames } from '../../modelDefinition/types/methodSemantics';
import { BandsLoop } from './types';
import { rise, wave } from './waves';

/** Links refer to this loop. Never change it, add a new one instead */
export const bandsLoop0: BandsLoop = {
  densityOctaves: 3.6,
  getContrast: () => 1,
  // starts and ends without any bands. Some of the smooth pattern always stays, bands alone mostly show the first and last color
  settings: {
    strength: (u) => rise(u, 0.12) * (0.5 + 0.22 * wave(5 * u)),
    density: (u) => rise(u, 0.3) * (0.25 + 0.65 * wave(3 * u + 0.5)),
  },
  presets: [MethodNames.Sin, MethodNames.Sin, MethodNames.Cos, MethodNames.Sin, MethodNames.Cos, MethodNames.Sin],
  // prettier-ignore
  pace: [
    0, 6.37, 10.52, 15.84, 20.4, 22.5, 24.19, 25.71, 26.91, 27.96, 29.05, 30.5, 32.83, 35.57,
    37.14, 38.48, 39.88, 41.57, 43.73, 46.15, 50, 53.85, 56.27, 58.43, 60.12, 61.52, 62.86, 64.43,
    67.17, 69.5, 70.95, 72.04, 73.09, 74.29, 75.81, 77.5, 79.6, 84.16, 89.48, 93.63, 100,
  ],
};
