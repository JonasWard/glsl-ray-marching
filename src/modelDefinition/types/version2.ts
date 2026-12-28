import { DataEntryFactory } from 'url-safe-bitpacking';
import { EnumEntryDataType, OptionalEntryDataType, SingleLevelContentType } from 'url-safe-bitpacking/dist/types';
import { AttributeNames } from '../enums/attributeNames';
import { SourceType } from './sourceType';
import { colors, float, source } from './version1';

/** Changing anything in here breaks existing links, add a new version instead */

export const MAX_CANVAS_SIZE = 4096;
const LAST_TILING_METHOD = 6;
const LAST_BANDS_METHOD = 1;

const canvasSize: OptionalEntryDataType = [
  true,
  [
    DataEntryFactory.createInt(1024, 1, MAX_CANVAS_SIZE, AttributeNames.CanvasWidth),
    DataEntryFactory.createInt(1024, 1, MAX_CANVAS_SIZE, AttributeNames.CanvasHeight),
  ],
  [],
];

export const blendWith = (lastMethod: number): OptionalEntryDataType => [
  false,
  [],
  [DataEntryFactory.createEnum(0, lastMethod, AttributeNames.MethodEnumBlend), float(AttributeNames.BlendAmount, 0.5, 0, 1, 3)],
];

const gridTransformation: OptionalEntryDataType = [
  false,
  [],
  [
    float(AttributeNames.GridRotation, 0, -180, 180, 2),
    float(AttributeNames.StretchX, 0, -2, 2, 3),
    float(AttributeNames.StretchY, 0, -2, 2, 3),
    float(AttributeNames.ShiftX, 0, 0, 1, 3),
    float(AttributeNames.ShiftY, 0, 0, 1, 3),
  ],
];

export const tiling: EnumEntryDataType = [
  SourceType.Off,
  [
    DataEntryFactory.createEnum(0, 63, AttributeNames.Loop),
    float(AttributeNames.LoopPosition, 0, 0, 100, 3),
    float(AttributeNames.StrengthOffset, 0, -1, 1, 2),
    float(AttributeNames.SizeOffset, 0, -1, 1, 2),
    float(AttributeNames.DistortionOffset, 0, -1, 1, 2),
  ],
  [
    DataEntryFactory.createEnum(3, LAST_TILING_METHOD, AttributeNames.MethodEnumPre),
    float(AttributeNames.Strength, 1, 0, 1, 3),
    float(AttributeNames.XSpacing, 4, 0.1, 100, 3),
    float(AttributeNames.YSpacing, 4, 0.1, 100, 3),
    [AttributeNames.Blend, blendWith(LAST_TILING_METHOD)],
    [AttributeNames.Transformation, gridTransformation],
  ],
  [],
];

export const exploreBands: [SingleLevelContentType, ...SingleLevelContentType[]] = [
  DataEntryFactory.createEnum(0, 63, AttributeNames.Loop),
  float(AttributeNames.LoopPosition, 0, 0, 100, 3),
  float(AttributeNames.StrengthOffset, 0, -1, 1, 2),
  float(AttributeNames.DensityOffset, 0, -1, 1, 2),
];

const bands: EnumEntryDataType = [
  SourceType.Off,
  exploreBands,
  [
    DataEntryFactory.createEnum(0, LAST_BANDS_METHOD, AttributeNames.MethodEnumPost),
    float(AttributeNames.Strength, 1, 0, 1, 3),
    float(AttributeNames.MethodScale, 0.2, 0.001, 1000, 3),
    float(AttributeNames.Phase, 0, 0, 360, 1),
    [AttributeNames.Blend, blendWith(LAST_BANDS_METHOD)],
  ],
  [],
];

export const viewport: SingleLevelContentType = [
  AttributeNames.Viewport,
  [
    [AttributeNames.CanvasFullScreen, canvasSize],
    [
      AttributeNames.WorldOrigin,
      [float(AttributeNames.X, 1, -500, 500, 3), float(AttributeNames.Y, 1, -500, 500, 3), float(AttributeNames.Z, 1, -500, 500, 3)],
    ],
    [AttributeNames.MousePosition, [float(AttributeNames.Rotation, 0, 0, 360, 1), float(AttributeNames.ZoomLevel, 1, 0.001, 1000, 3)]],
  ],
];

export const versionArrayDefinition2: SingleLevelContentType[] = [
  viewport,
  [AttributeNames.Source, source],
  [AttributeNames.Tiling, tiling],
  [AttributeNames.Bands, bands],
  [AttributeNames.Shmuck, [DataEntryFactory.createBoolean(false, AttributeNames.DiscreteGradient), [AttributeNames.ColorCount, colors]]],
];
