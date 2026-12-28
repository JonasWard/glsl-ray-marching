import { MethodNames } from '../../modelDefinition/types/methodSemantics';
import { BandsLoop } from './types';
import { rise, wave } from './waves';

/** standard deviation of a typical pattern */
const PATTERN_SPREAD = 0.32;

/** Links refer to this loop. Never change it, add a new one instead */
export const bandsLoop1: BandsLoop = {
  densityOctaves: 3.6,
  // a sine of the pattern spreads its values further the denser the bands are, this undoes that.
  // So the bands use the same mix of colors as the smooth pattern, instead of mostly the first and last one
  getContrast: (scale) => PATTERN_SPREAD / Math.sqrt((1 - Math.exp(-2 * (PATTERN_SPREAD / scale) ** 2)) / 2),
  // starts and ends without any bands
  settings: {
    strength: (u) => rise(u, 0.12) * (0.75 + 0.25 * wave(5 * u)),
    density: (u) => rise(u, 0.3) * (0.25 + 0.65 * wave(3 * u + 0.5)),
  },
  presets: [MethodNames.Sin, MethodNames.Sin, MethodNames.Cos, MethodNames.Sin, MethodNames.Cos, MethodNames.Sin],
  // prettier-ignore
  pace: [
    0, 6.15, 10.54, 14.79, 19.46, 21.77, 23.74, 25.54, 26.83, 27.88, 28.92, 30.25, 32.24, 35.23,
    36.85, 38.28, 39.74, 41.53, 43.91, 46.41, 50, 53.59, 56.09, 58.47, 60.26, 61.72, 63.15, 64.77,
    67.76, 69.75, 71.08, 72.12, 73.17, 74.46, 76.26, 78.23, 80.54, 85.21, 89.46, 93.85, 100,
  ],
};
