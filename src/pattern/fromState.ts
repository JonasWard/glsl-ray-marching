import { AttributeNames } from '../modelDefinition/enums/attributeNames';
import { getValues } from '../modelDefinition/stateValues';
import { SourceType } from '../modelDefinition/types/sourceType';
import { ExploreState } from './explore';
import { getExploreBands } from './exploreBands';
import { getExploreLayers } from './exploreLayers';
import { getExploreTiling } from './exploreTiling';
import { getBandsLoop, getLayerLoop, getTilingLoop } from './loops';
import { BandsSetting, LayerSetting, Settings, TilingSetting } from './loops/types';
import { Bands, Layer, Nesting, Pattern, Tiling } from './types';

/** where the offset of each setting is stored */
export const layerOffsetNames: { [name in LayerSetting]: AttributeNames } = {
  complexity: AttributeNames.ComplexityOffset,
  intensity: AttributeNames.IntensityOffset,
  distortion: AttributeNames.DistortionOffset,
  misalignment: AttributeNames.MisalignmentOffset,
};
export const tilingOffsetNames: { [name in TilingSetting]: AttributeNames } = {
  strength: AttributeNames.StrengthOffset,
  size: AttributeNames.SizeOffset,
  distortion: AttributeNames.DistortionOffset,
};
export const bandsOffsetNames: { [name in BandsSetting]: AttributeNames } = {
  strength: AttributeNames.StrengthOffset,
  density: AttributeNames.DensityOffset,
};

export const toExploreState = <Name extends string>(values: any, offsetNames: { [name in Name]: AttributeNames }): ExploreState<Name> => ({
  position: values[AttributeNames.LoopPosition],
  offsets: Object.fromEntries(Object.entries<AttributeNames>(offsetNames).map(([name, attribute]) => [name, values[attribute]])) as Settings<Name>,
});

export const layerFromValues = (values: any): Layer => {
  const { s: hasBlend, v: blend } = values[AttributeNames.Blend];
  const { s: hasTransformation, v: transformation } = values[AttributeNames.Transformation];

  return {
    type: values[AttributeNames.MethodEnumMain],
    scale: values[AttributeNames.MethodScale],
    amount: values[AttributeNames.Amount],
    blendType: hasBlend ? blend[AttributeNames.MethodEnumBlend] : values[AttributeNames.MethodEnumMain],
    blend: hasBlend ? blend[AttributeNames.BlendAmount] : 0,
    rotation: hasTransformation
      ? [transformation[AttributeNames.RotationX], transformation[AttributeNames.RotationY], transformation[AttributeNames.RotationZ]]
      : [0, 0, 0],
    stretch: hasTransformation ? [transformation[AttributeNames.StretchX], transformation[AttributeNames.StretchY]] : [0, 0],
    center: hasTransformation ? [transformation[AttributeNames.CenterX], transformation[AttributeNames.CenterY]] : [0, 0],
  };
};

const getSource = ({ s: type, v: values }: any): Pick<Pattern, 'nesting' | 'contrast' | 'layers'> => {
  if (type === SourceType.Manual)
    return {
      nesting: values[AttributeNames.Nesting],
      contrast: values[AttributeNames.Contrast],
      layers: values[AttributeNames.Layers].v.map(layerFromValues),
    };

  const loop = getLayerLoop(values[AttributeNames.Loop]);
  return { nesting: Nesting.Even, contrast: loop.contrast, layers: getExploreLayers(loop, toExploreState(values, layerOffsetNames)) };
};

const getBlend = ({ s: hasBlend, v: blend }: any, method: number) => ({
  blendMethod: hasBlend ? blend[AttributeNames.MethodEnumBlend] : method,
  blend: hasBlend ? blend[AttributeNames.BlendAmount] : 0,
});

const getTiling = ({ s: type, v: values }: any): Tiling | undefined => {
  if (type === SourceType.Off) return undefined;
  if (type === SourceType.Explore) return getExploreTiling(getTilingLoop(values[AttributeNames.Loop]), toExploreState(values, tilingOffsetNames));

  const method = values[AttributeNames.MethodEnumPre];
  const { s: hasGrid, v: grid } = values[AttributeNames.Transformation];
  return {
    method,
    ...getBlend(values[AttributeNames.Blend], method),
    strength: values[AttributeNames.Strength],
    size: [values[AttributeNames.XSpacing], values[AttributeNames.YSpacing]],
    rotation: hasGrid ? grid[AttributeNames.GridRotation] : 0,
    stretch: hasGrid ? [grid[AttributeNames.StretchX], grid[AttributeNames.StretchY]] : [0, 0],
    shift: hasGrid ? [grid[AttributeNames.ShiftX], grid[AttributeNames.ShiftY]] : [0, 0],
  };
};

const getBands = ({ s: type, v: values }: any): Bands | undefined => {
  if (type === SourceType.Off) return undefined;
  if (type === SourceType.Explore) return getExploreBands(getBandsLoop(values[AttributeNames.Loop]), toExploreState(values, bandsOffsetNames));

  const method = values[AttributeNames.MethodEnumPost];
  return {
    method,
    ...getBlend(values[AttributeNames.Blend], method),
    strength: values[AttributeNames.Strength],
    scale: values[AttributeNames.MethodScale],
    phase: values[AttributeNames.Phase],
    contrast: values[AttributeNames.Contrast],
  };
};

export const patternFromState = (state: any): Pattern => {
  const {
    [AttributeNames.Viewport]: viewport,
    [AttributeNames.Source]: source,
    [AttributeNames.Tiling]: tiling,
    [AttributeNames.Bands]: bands,
    [AttributeNames.Shmuck]: colors,
  } = getValues(state);
  const origin = viewport[AttributeNames.WorldOrigin];

  return {
    ...getSource(source),
    tiling: getTiling(tiling),
    bands: getBands(bands),
    origin: [origin[AttributeNames.X], origin[AttributeNames.Y], origin[AttributeNames.Z]],
    zoom: viewport[AttributeNames.MousePosition][AttributeNames.ZoomLevel],
    rotation: viewport[AttributeNames.MousePosition][AttributeNames.Rotation],
    colors: colors[AttributeNames.ColorCount].v.map((c: any) => [c[AttributeNames.R], c[AttributeNames.G], c[AttributeNames.B]]),
    discreteGradient: colors[AttributeNames.DiscreteGradient],
  };
};
