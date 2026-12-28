import { AttributeNames } from '../modelDefinition/enums/attributeNames';
import { Layer, Nesting, Pattern } from './types';

const toLayer = (entry: any): Layer => ({
  type: entry[AttributeNames.MethodEnumMain].value,
  scale: entry[AttributeNames.MethodScale].value,
  amount: 1,
  blendType: entry[AttributeNames.MethodEnumMain].value,
  blend: 0,
  rotation: [0, 0, 0],
  stretch: [0, 0],
  center: [0, 0],
});

export const patternFromState = (data: any): Pattern => {
  const viewport = data[AttributeNames.Viewport];
  const methods = data[AttributeNames.Methods];
  const pre = methods[AttributeNames.PreProcessingMethods];
  const post = methods[AttributeNames.PostProcessingMethods];
  const origin = viewport[AttributeNames.WorldOrigin];
  const colors = data[AttributeNames.Shmuck];

  return {
    nesting: Nesting.FromCenter,
    contrast: 0.5,
    layers: methods[AttributeNames.MainMethods].v.map(toLayer),
    pre: pre.s.value
      ? { method: pre.v[AttributeNames.MethodEnumPre].value, spacing: [pre.v[AttributeNames.XSpacing].value, pre.v[AttributeNames.YSpacing].value] }
      : undefined,
    post: post.s.value ? { method: post.v[AttributeNames.MethodEnumPost].value, scale: post.v[AttributeNames.MethodScale].value } : undefined,
    origin: [origin[AttributeNames.X].value, origin[AttributeNames.Y].value, origin[AttributeNames.Z].value],
    zoom: viewport[AttributeNames.MousePosition][AttributeNames.ZoomLevel].value,
    rotation: viewport[AttributeNames.MousePosition][AttributeNames.Rotation].value,
    colors: colors[AttributeNames.ColorCount].v.map((c: any) => [c[AttributeNames.R].value, c[AttributeNames.G].value, c[AttributeNames.B].value]),
    discreteGradient: colors[AttributeNames.DiscreteGradient].value,
  };
};
