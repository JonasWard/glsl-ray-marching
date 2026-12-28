import { DataEntryFactory } from 'url-safe-bitpacking';
import { ArrayEntryDataType, EnumEntryDataType, OptionalEntryDataType, SingleLevelContentType } from 'url-safe-bitpacking/dist/types';
import { AttributeNames } from '../enums/attributeNames';
import { SourceType } from './sourceType';

/** Changing anything in here breaks existing links, add a new version instead */

const LAST_MAIN_METHOD = 5;

export const float = (name: AttributeNames, value: number, min: number, max: number, precision: 0 | 1 | 2 | 3) =>
  DataEntryFactory.createFloat(value, min, max, precision, name);

const canvasSize: OptionalEntryDataType = [
  true,
  [DataEntryFactory.createInt(200, 200, 4200, AttributeNames.CanvasWidth), DataEntryFactory.createInt(200, 200, 4200, AttributeNames.CanvasHeight)],
  [],
];

const explore: [SingleLevelContentType, ...SingleLevelContentType[]] = [
  DataEntryFactory.createEnum(0, 63, AttributeNames.Loop),
  float(AttributeNames.LoopPosition, 0, 0, 100, 3),
  float(AttributeNames.ComplexityOffset, 0, -1, 1, 2),
  float(AttributeNames.IntensityOffset, 0, -1, 1, 2),
  float(AttributeNames.DistortionOffset, 0, -1, 1, 2),
  float(AttributeNames.MisalignmentOffset, 0, -1, 1, 2),
];

const blend: OptionalEntryDataType = [
  false,
  [],
  [DataEntryFactory.createEnum(0, LAST_MAIN_METHOD, AttributeNames.MethodEnumBlend), float(AttributeNames.BlendAmount, 0.5, 0, 1, 3)],
];

const transformation: OptionalEntryDataType = [
  false,
  [],
  [
    float(AttributeNames.RotationX, 0, -180, 180, 2),
    float(AttributeNames.RotationY, 0, -180, 180, 2),
    float(AttributeNames.RotationZ, 0, -180, 180, 2),
    float(AttributeNames.StretchX, 0, -2, 2, 3),
    float(AttributeNames.StretchY, 0, -2, 2, 3),
    float(AttributeNames.CenterX, 0, -50, 50, 3),
    float(AttributeNames.CenterY, 0, -50, 50, 3),
  ],
];

const layers: ArrayEntryDataType = [
  [1, 3],
  [
    DataEntryFactory.createEnum(0, LAST_MAIN_METHOD, AttributeNames.MethodEnumMain),
    float(AttributeNames.MethodScale, 1, 0.001, 1000, 3),
    float(AttributeNames.Amount, 1, 0, 1, 3),
    [AttributeNames.Blend, blend],
    [AttributeNames.Transformation, transformation],
  ],
];

export const source: EnumEntryDataType = [
  SourceType.Explore,
  explore,
  [DataEntryFactory.createEnum(1, 1, AttributeNames.Nesting), float(AttributeNames.Contrast, 0.5, 0, 2, 2), [AttributeNames.Layers, layers]],
];

const preMethod: OptionalEntryDataType = [
  false,
  [],
  [
    DataEntryFactory.createEnum(0, 4, AttributeNames.MethodEnumPre),
    float(AttributeNames.XSpacing, 1, 0.1, 100, 3),
    float(AttributeNames.YSpacing, 1, 0.1, 100, 3),
  ],
];

const postMethod: OptionalEntryDataType = [
  false,
  [],
  [DataEntryFactory.createEnum(0, 1, AttributeNames.MethodEnumPost), float(AttributeNames.MethodScale, 1, 0.001, 1000, 3)],
];

export const colors: ArrayEntryDataType = [
  [2, 10],
  [
    DataEntryFactory.createInt(255, 0, 255, AttributeNames.R),
    DataEntryFactory.createInt(0, 0, 255, AttributeNames.G),
    DataEntryFactory.createInt(0, 0, 255, AttributeNames.B),
  ],
];

export const versionArrayDefinition1: SingleLevelContentType[] = [
  [
    AttributeNames.Viewport,
    [
      [AttributeNames.CanvasFullScreen, canvasSize],
      [
        AttributeNames.WorldOrigin,
        [float(AttributeNames.X, 1, -500, 500, 3), float(AttributeNames.Y, 1, -500, 500, 3), float(AttributeNames.Z, 1, -500, 500, 3)],
      ],
      [AttributeNames.MousePosition, [float(AttributeNames.Rotation, 0, 0, 360, 1), float(AttributeNames.ZoomLevel, 1, 0.001, 1000, 3)]],
    ],
  ],
  [AttributeNames.Source, source],
  [
    AttributeNames.Methods,
    [
      [AttributeNames.PreProcessingMethods, preMethod],
      [AttributeNames.PostProcessingMethods, postMethod],
    ],
  ],
  [AttributeNames.Shmuck, [DataEntryFactory.createBoolean(false, AttributeNames.DiscreteGradient), [AttributeNames.ColorCount, colors]]],
];
