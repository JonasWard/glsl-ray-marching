import { mainMethods } from '../modelDefinition/types/methodSemantics';
import { clamp, ExploreState, getSegment, getSettings, interpolate, modulus, smooth } from './explore';
import { LayerLoop, LayerSetting, PresetLayer } from './loops/types';
import { Layer, MAX_LAYERS } from './types';

/** Low complexity alternates between presets with one and two layers, high complexity has three everywhere */
const getPresence = (preset: number, layer: number, complexity: number) => {
  if (layer === 0) return 1;
  const layerCount = 1 + (preset % 2) * (1 - complexity) + 2 * complexity;
  return smooth(clamp(layerCount - layer));
};

export const getExploreLayers = (loop: LayerLoop, state: ExploreState<LayerSetting>): Layer[] => {
  const { complexity, intensity, distortion, misalignment } = getSettings(loop, state);
  const count = loop.presets.length;
  const { index, u } = getSegment(count, state.position);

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
