import { postProcessingMethods } from '../modelDefinition/types/methodSemantics';
import { ExploreState, getSegment, getSettings, smooth } from './explore';
import { BandsLoop, BandsSetting } from './loops/types';
import { Bands } from './types';

export const getExploreBands = (loop: BandsLoop, state: ExploreState<BandsSetting>): Bands => {
  const { strength, density } = getSettings(loop, state);
  const scale = 2 ** (-loop.densityOctaves * density);
  const { index, u } = getSegment(loop.presets.length, state.position);

  return {
    method: postProcessingMethods.indexOf(loop.presets[index]),
    blendMethod: postProcessingMethods.indexOf(loop.presets[(index + 1) % loop.presets.length]),
    blend: smooth(u),
    strength,
    scale,
    phase: 0,
    contrast: loop.getContrast(scale),
  };
};
