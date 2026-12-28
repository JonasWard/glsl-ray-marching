import { AttributeNames } from '../modelDefinition/enums/attributeNames';
import { Layer, Pattern } from './types';

const valuesFromLayer = ({ type, scale, amount, blendType, blend, rotation, stretch, center }: Layer) => {
  const hasBlend = type !== blendType && blend > 0 && blend < 1;
  const hasTransformation = [...rotation, ...stretch, ...center].some((v) => v !== 0);

  return {
    [AttributeNames.MethodEnumMain]: blend >= 1 ? blendType : type,
    [AttributeNames.MethodScale]: scale,
    [AttributeNames.Amount]: amount,
    [AttributeNames.Blend]: { s: hasBlend, v: hasBlend ? { [AttributeNames.MethodEnumBlend]: blendType, [AttributeNames.BlendAmount]: blend } : {} },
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
export const manualValuesFromPattern = ({ nesting, contrast, layers }: Pattern) => ({
  [AttributeNames.Nesting]: nesting,
  [AttributeNames.Contrast]: contrast,
  [AttributeNames.Layers]: { s: layers.length, v: layers.map(valuesFromLayer) },
});
