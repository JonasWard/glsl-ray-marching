import { mainMethods } from '../modelDefinition/types/methodSemantics';
import { Loop, PresetLayer, settingNames, Settings } from './loops/types';
import { Layer, MAX_LAYERS } from './types';

export type ExploreState = {
  /** 0 - 100, both ends are the same */
  position: number;
  /** what the user added to the settings of the loop */
  offsets: Settings;
};

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const modulus = (a: number, b: number) => ((a % b) + b) % b;

export const getSettings = (loop: Loop, { position, offsets }: ExploreState): Settings =>
  Object.fromEntries(settingNames.map((name) => [name, clamp(loop.settings[name](position / 100) + offsets[name])])) as Settings;

/** The offsets that are needed to have these settings at this position */
export const getOffsets = (loop: Loop, position: number, settings: Settings): Settings =>
  Object.fromEntries(settingNames.map((name) => [name, settings[name] - loop.settings[name](position / 100)])) as Settings;

/** Slope that keeps the curve between its neighbours (Fritsch-Carlson), so it never overshoots a preset */
const getSlope = (get: (i: number) => number, i: number) => {
  const [before, after] = [get(i) - get(i - 1), get(i + 1) - get(i)];
  return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
};

const interpolate = (get: (i: number) => number, i: number, u: number) => {
  const [u2, u3] = [u * u, u * u * u];
  return (2 * u3 - 3 * u2 + 1) * get(i) + (u3 - 2 * u2 + u) * getSlope(get, i) + (3 * u2 - 2 * u3) * get(i + 1) + (u3 - u2) * getSlope(get, i + 1);
};

/** Low complexity alternates between presets with one and two layers, high complexity has three everywhere */
const getPresence = (preset: number, layer: number, complexity: number) => {
  if (layer === 0) return 1;
  const layerCount = 1 + (preset % 2) * (1 - complexity) + 2 * complexity;
  return smooth(clamp(layerCount - layer));
};

export const getExploreLayers = (loop: Loop, state: ExploreState): Layer[] => {
  const { complexity, intensity, distortion, misalignment } = getSettings(loop, state);
  const count = loop.presets.length;
  const at = modulus(state.position / 100, 1) * count;
  const index = Math.floor(at);
  const u = at - index;

  const layers = Array.from({ length: MAX_LAYERS }, (_, i): Layer => {
    const preset = (n: number) => loop.presets[modulus(n, count)][i];
    const value = (get: (layer: PresetLayer) => number) => interpolate((n) => get(preset(n)), index, u);

    const presence = [index, (index + 1) % count].map((n) => getPresence(n, i, complexity));
    const scale = loop.lowScales[i] * 2 ** (intensity * value((l) => l.octaves));
    // relative to the scale, so every layer shifts by the same share of its own pattern
    const reach = (misalignment * loop.centerReach[i]) / scale;

    return {
      type: mainMethods.indexOf(preset(index).method),
      blendType: mainMethods.indexOf(preset(index + 1).method),
      blend: smooth(u),
      amount: presence[0] + (presence[1] - presence[0]) * smooth(u),
      scale,
      rotation: [0, 1, 2].map((n) => (distortion * value((l) => l.rotation[n]) * 180) / Math.PI) as Layer['rotation'],
      stretch: [0, 1].map((n) => distortion * value((l) => l.stretch[n])) as Layer['stretch'],
      center: [0, 1].map((n) => reach * value((l) => l.center[n])) as Layer['center'],
    };
  });

  // a layer without any presence also hides everything nested inside of it
  const absent = layers.findIndex((l) => l.amount <= 0);
  return absent < 0 ? layers : layers.slice(0, absent);
};

/** Position on the loop for the explore slider (0 - 1) */
export const getPositionForSlider = ({ pace }: Loop, slider: number): number => {
  const at = clamp(slider) * (pace.length - 1);
  const i = Math.min(pace.length - 2, Math.floor(at));
  return pace[i] + (pace[i + 1] - pace[i]) * (at - i);
};

export const getSliderForPosition = ({ pace }: Loop, position: number): number => {
  const i = clamp(pace.findIndex((v) => v > position) - 1, 0, pace.length - 2);
  const start = position >= 100 ? pace.length - 2 : i;
  return (start + (position - pace[start]) / (pace[start + 1] - pace[start])) / (pace.length - 1);
};
