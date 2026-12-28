import { AttributeNames } from '../modelDefinition/enums/attributeNames';
import { getValues } from '../modelDefinition/stateValues';
import { SourceType } from '../modelDefinition/types/sourceType';
import { ExploreState } from './explore';
import { getExploreLayers } from './exploreLayers';
import { getLayerLoop } from './loops';
import { LayerSetting } from './loops/types';
import { Layer, Nesting, Pattern } from './types';

export const exploreStateFromValues = (values: any): ExploreState<LayerSetting> => ({
  position: values[AttributeNames.LoopPosition],
  offsets: {
    complexity: values[AttributeNames.ComplexityOffset],
    intensity: values[AttributeNames.IntensityOffset],
    distortion: values[AttributeNames.DistortionOffset],
    misalignment: values[AttributeNames.MisalignmentOffset],
  },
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
  return { nesting: Nesting.Even, contrast: loop.contrast, layers: getExploreLayers(loop, exploreStateFromValues(values)) };
};

export const patternFromState = (state: any): Pattern => {
  const {
    [AttributeNames.Viewport]: viewport,
    [AttributeNames.Source]: source,
    [AttributeNames.Methods]: methods,
    [AttributeNames.Shmuck]: colors,
  } = getValues(state);
  const pre = methods[AttributeNames.PreProcessingMethods];
  const post = methods[AttributeNames.PostProcessingMethods];
  const origin = viewport[AttributeNames.WorldOrigin];

  return {
    ...getSource(source),
    tiling: pre.s
      ? {
          method: pre.v[AttributeNames.MethodEnumPre],
          blendMethod: pre.v[AttributeNames.MethodEnumPre],
          blend: 0,
          strength: 1,
          size: [pre.v[AttributeNames.XSpacing], pre.v[AttributeNames.YSpacing]],
          rotation: 0,
          stretch: [0, 0],
          shift: [0, 0],
        }
      : undefined,
    bands: post.s
      ? {
          method: post.v[AttributeNames.MethodEnumPost],
          blendMethod: post.v[AttributeNames.MethodEnumPost],
          blend: 0,
          strength: 1,
          scale: post.v[AttributeNames.MethodScale],
          phase: 0,
        }
      : undefined,
    origin: [origin[AttributeNames.X], origin[AttributeNames.Y], origin[AttributeNames.Z]],
    zoom: viewport[AttributeNames.MousePosition][AttributeNames.ZoomLevel],
    rotation: viewport[AttributeNames.MousePosition][AttributeNames.Rotation],
    colors: colors[AttributeNames.ColorCount].v.map((c: any) => [c[AttributeNames.R], c[AttributeNames.G], c[AttributeNames.B]]),
    discreteGradient: colors[AttributeNames.DiscreteGradient],
  };
};
