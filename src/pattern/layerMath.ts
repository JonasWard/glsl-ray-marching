import { MethodNames, mainMethods } from '../modelDefinition/types/methodSemantics';
import { Layer, Tiling } from './types';

/** standard deviation of each method, used to keep the contrast while blending two of them */
const DEVIATION: { [name: string]: number } = {
  [MethodNames.Gyroid]: 0.288,
  [MethodNames.SchwarzD]: 0.236,
  [MethodNames.SchwarzP]: 0.408,
  [MethodNames.Neovius]: 0.302,
  [MethodNames.Perlin]: 0.293,
};
const FALLBACK_DEVIATION = 0.3;

const correlation = (a: MethodNames, b: MethodNames) => {
  if (a === b) return 1;
  const similar = [MethodNames.SchwarzP, MethodNames.Neovius];
  return similar.includes(a) && similar.includes(b) ? 0.92 : 0;
};

/** Weights for both methods of a layer. A plain mix of unrelated methods would lose up to 30% contrast halfway */
export const getBlendGains = ({ type, blendType, blend }: Layer): [number, number] => {
  if (type === blendType || blend <= 0) return [1, 0];
  if (blend >= 1) return [0, 1];
  const [a, b] = [mainMethods[type], mainMethods[blendType]];
  const x = (1 - blend) * (DEVIATION[a] ?? FALLBACK_DEVIATION);
  const y = blend * (DEVIATION[b] ?? FALLBACK_DEVIATION);
  const gain = (x + y) / Math.sqrt(x * x + y * y + 2 * correlation(a, b) * x * y);
  return [(1 - blend) * gain, blend * gain];
};

/** stretch * rotation as a column-major 3x3 matrix */
export const getLayerMatrix = ({ rotation, stretch }: Layer): number[] => {
  const [x, y, z] = rotation.map((v) => (v * Math.PI) / 180);
  const angle = Math.hypot(x, y, z);
  const s = angle < 1e-6 ? 1 : Math.sin(angle) / angle;
  const c = angle < 1e-6 ? 0.5 : (1 - Math.cos(angle)) / (angle * angle);
  const d = Math.cos(angle);
  const rows = [
    [d + c * x * x, c * x * y - s * z, c * x * z + s * y],
    [c * x * y + s * z, d + c * y * y, c * y * z - s * x],
    [c * x * z - s * y, c * y * z + s * x, d + c * z * z],
  ];
  const scale = [2 ** stretch[0], 2 ** stretch[1], 2 ** (-stretch[0] - stretch[1])];
  return [0, 1, 2].flatMap((column) => [0, 1, 2].map((row) => scale[row] * rows[row][column]));
};

/** stretch * rotation of the tiling grid and its inverse, both as column-major 2x2 matrices */
export const getGridMatrix = ({ rotation, stretch }: Tiling): { matrix: number[]; inverse: number[] } => {
  const angle = (rotation * Math.PI) / 180;
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const [x, y] = stretch.map((v) => 2 ** v);
  return { matrix: [x * c, y * s, -x * s, y * c], inverse: [c / x, -s / x, s / y, c / y] };
};
