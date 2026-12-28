import { BaseLoop, Settings } from './loops/types';

export type ExploreState<Name extends string> = {
  /** 0 - 100, both ends are the same */
  position: number;
  /** what the user added to the settings of the loop */
  offsets: Settings<Name>;
};

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const smooth = (v: number) => v * v * (3 - 2 * v);
export const modulus = (a: number, b: number) => ((a % b) + b) % b;

const getNames = <Name extends string>(loop: BaseLoop<Name>) => Object.keys(loop.settings) as Name[];

export const getSettings = <Name extends string>(loop: BaseLoop<Name>, { position, offsets }: ExploreState<Name>): Settings<Name> =>
  Object.fromEntries(getNames(loop).map((name) => [name, clamp(loop.settings[name](position / 100) + offsets[name])])) as Settings<Name>;

/** The offsets that are needed to have these settings at this position */
export const getOffsets = <Name extends string>(loop: BaseLoop<Name>, position: number, settings: Settings<Name>): Settings<Name> =>
  Object.fromEntries(getNames(loop).map((name) => [name, settings[name] - loop.settings[name](position / 100)])) as Settings<Name>;

/** The preset before this position, and how far it is to the next one */
export const getSegment = (presetCount: number, position: number): { index: number; u: number } => {
  const at = modulus(position / 100, 1) * presetCount;
  return { index: Math.floor(at), u: at - Math.floor(at) };
};

/** Slope that keeps the curve between its neighbours (Fritsch-Carlson), so it never overshoots a preset */
const getSlope = (get: (i: number) => number, i: number) => {
  const [before, after] = [get(i) - get(i - 1), get(i + 1) - get(i)];
  return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
};

/** Smooth curve through the values of all presets, u goes from preset i (0) to the next one (1) */
export const interpolate = (get: (i: number) => number, i: number, u: number) => {
  const [u2, u3] = [u * u, u * u * u];
  return (2 * u3 - 3 * u2 + 1) * get(i) + (u3 - 2 * u2 + u) * getSlope(get, i) + (3 * u2 - 2 * u3) * get(i + 1) + (u3 - u2) * getSlope(get, i + 1);
};

/** Position on the loop for the explore slider (0 - 1) */
export const getPositionForSlider = ({ pace }: BaseLoop<string>, slider: number): number => {
  const at = clamp(slider) * (pace.length - 1);
  const i = Math.min(pace.length - 2, Math.floor(at));
  return pace[i] + (pace[i + 1] - pace[i]) * (at - i);
};

export const getSliderForPosition = ({ pace }: BaseLoop<string>, position: number): number => {
  const i = clamp(pace.findIndex((v) => v > position) - 1, 0, pace.length - 2);
  const start = position >= 100 ? pace.length - 2 : i;
  return (start + (position - pace[start]) / (pace[start + 1] - pace[start])) / (pace.length - 1);
};
