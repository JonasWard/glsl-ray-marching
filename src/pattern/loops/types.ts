import { MethodNames } from '../../modelDefinition/types/methodSemantics';
import { Triple } from '../types';

/** all between 0 and 1 */
export type Settings<Name extends string> = { [name in Name]: number };

export type BaseLoop<Name extends string> = {
  /** the value of each setting along the loop, u goes from 0 to 1 */
  settings: { [name in Name]: (u: number) => number };
  /** loop positions (0 - 100) at even steps of the explore slider, spaced so the image changes at an even speed */
  pace: number[];
};

export type LayerSetting = 'complexity' | 'intensity' | 'distortion' | 'misalignment';

export type PresetLayer = {
  method: MethodNames;
  /** how far the scale rises above the lowest scale of the layer at full intensity */
  octaves: number;
  /** rotation vector in radians at full distortion */
  rotation: number[];
  /** octaves along x and y at full distortion */
  stretch: number[];
  /** direction and distance of the center at full misalignment, relative to the size of the pattern */
  center: number[];
};

export type LayerLoop = BaseLoop<LayerSetting> & {
  contrast: number;
  lowScales: Triple;
  centerReach: Triple;
  /** three layers each, outermost first */
  presets: PresetLayer[][];
};

export type TilingSetting = 'strength' | 'size' | 'distortion';

export type TilingPreset = {
  method: MethodNames;
  /** octaves the tiles of this preset are larger than others, along x and y */
  octaves: number[];
  /** radians at full distortion */
  rotation: number;
  /** octaves along x at full distortion, y gets the opposite */
  stretch: number;
};

export type TilingLoop = BaseLoop<TilingSetting> & {
  /** size of a tile when the size setting is 0 and 1 */
  sizes: [number, number];
  presets: TilingPreset[];
};

export type BandsSetting = 'strength' | 'density';

export type BandsLoop = BaseLoop<BandsSetting> & {
  /** octaves the bands get denser when the density goes from 0 to 1 */
  densityOctaves: number;
  /** for bands of this scale */
  getContrast: (scale: number) => number;
  presets: MethodNames[];
};
