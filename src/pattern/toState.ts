import { AttributeNames } from '../modelDefinition/enums/attributeNames';
import { Bands, Layer, Pattern, Tiling } from './types';

type Blended = { blend: number; blendMethod: number };

/** a finished blend is the same as only having the second method */
const getMethod = (method: number, { blend, blendMethod }: Blended) => (blend >= 1 ? blendMethod : method);
const blendToValues = (method: number, { blend, blendMethod }: Blended) => {
  const hasBlend = method !== blendMethod && blend > 0 && blend < 1;
  return { s: hasBlend, v: hasBlend ? { [AttributeNames.MethodEnumBlend]: blendMethod, [AttributeNames.BlendAmount]: blend } : {} };
};

const valuesFromLayer = ({ type, scale, amount, blendType, blend, rotation, stretch, center }: Layer) => {
  const blended = { blend, blendMethod: blendType };
  const hasTransformation = [...rotation, ...stretch, ...center].some((v) => v !== 0);

  return {
    [AttributeNames.MethodEnumMain]: getMethod(type, blended),
    [AttributeNames.MethodScale]: scale,
    [AttributeNames.Amount]: amount,
    [AttributeNames.Blend]: blendToValues(type, blended),
    [AttributeNames.Transformation]: {
      s: hasTransformation,
      v: hasTransformation
        ? {
            [AttributeNames.RotationX]: rotation[0],
            [AttributeNames.RotationY]: rotation[1],
            [AttributeNames.RotationZ]: rotation[2],
            [AttributeNames.StretchX]: stretch[0],
            [AttributeNames.StretchY]: stretch[1],
            [AttributeNames.CenterX]: center[0],
            [AttributeNames.CenterY]: center[1],
          }
        : {},
    },
  };
};

/** The manual settings that give the same image as this pattern */
export const layersToValues = ({ nesting, contrast, layers }: Pattern) => ({
  [AttributeNames.Nesting]: nesting,
  [AttributeNames.Contrast]: contrast,
  [AttributeNames.Layers]: { s: layers.length, v: layers.map(valuesFromLayer) },
});

export const tilingToValues = (tiling: Tiling) => ({
  [AttributeNames.MethodEnumPre]: getMethod(tiling.method, tiling),
  [AttributeNames.Strength]: tiling.strength,
  [AttributeNames.XSpacing]: tiling.size[0],
  [AttributeNames.YSpacing]: tiling.size[1],
  [AttributeNames.Blend]: blendToValues(tiling.method, tiling),
  [AttributeNames.Transformation]: {
    s: true,
    v: {
      [AttributeNames.GridRotation]: tiling.rotation,
      [AttributeNames.StretchX]: tiling.stretch[0],
      [AttributeNames.StretchY]: tiling.stretch[1],
      [AttributeNames.ShiftX]: tiling.shift[0],
      [AttributeNames.ShiftY]: tiling.shift[1],
    },
  },
});

export const bandsToValues = (bands: Bands) => ({
  [AttributeNames.MethodEnumPost]: getMethod(bands.method, bands),
  [AttributeNames.Strength]: bands.strength,
  [AttributeNames.MethodScale]: bands.scale,
  [AttributeNames.Phase]: bands.phase,
  [AttributeNames.Contrast]: bands.contrast,
  [AttributeNames.Blend]: blendToValues(bands.method, bands),
});
