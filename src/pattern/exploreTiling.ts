import { preProcessingMethods } from '../modelDefinition/types/methodSemantics';
import { ExploreState, getSegment, getSettings, interpolate, modulus, smooth } from './explore';
import { TilingLoop, TilingPreset, TilingSetting } from './loops/types';
import { Tiling } from './types';

export const getExploreTiling = (loop: TilingLoop, state: ExploreState<TilingSetting>): Tiling => {
  const { strength, size, distortion } = getSettings(loop, state);
  const count = loop.presets.length;
  const { index, u } = getSegment(count, state.position);
  const preset = (n: number) => loop.presets[modulus(n, count)];
  const value = (get: (preset: TilingPreset) => number) => interpolate((n) => get(preset(n)), index, u);

  const [smallest, largest] = loop.sizes;
  const tileSize = smallest * (largest / smallest) ** size;
  const stretch = distortion * value((p) => p.stretch);

  return {
    method: preProcessingMethods.indexOf(preset(index).method),
    blendMethod: preProcessingMethods.indexOf(preset(index + 1).method),
    blend: smooth(u),
    strength,
    size: [tileSize * 2 ** value((p) => p.octaves[0]), tileSize * 2 ** value((p) => p.octaves[1])],
    rotation: (distortion * value((p) => p.rotation) * 180) / Math.PI,
    stretch: [stretch, -stretch],
    // puts the middle of a tile in the origin
    shift: [0.5, 0.5],
  };
};
