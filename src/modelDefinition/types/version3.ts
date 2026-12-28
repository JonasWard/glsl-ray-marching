import { DataEntryFactory } from 'url-safe-bitpacking';
import { EnumEntryDataType, SingleLevelContentType } from 'url-safe-bitpacking/dist/types';
import { AttributeNames } from '../enums/attributeNames';
import { SourceType } from './sourceType';
import { colors, float, source } from './version1';
import { blendWith, exploreBands, tiling, viewport } from './version2';

/** Changing anything in here breaks existing links, add a new version instead */

const LAST_BANDS_METHOD = 1;

/** the only difference to version 2 is the contrast */
const bands: EnumEntryDataType = [
  SourceType.Off,
  exploreBands,
  [
    DataEntryFactory.createEnum(0, LAST_BANDS_METHOD, AttributeNames.MethodEnumPost),
    float(AttributeNames.Strength, 1, 0, 1, 3),
    float(AttributeNames.Contrast, 0.45, 0, 2, 3),
    float(AttributeNames.MethodScale, 0.2, 0.001, 1000, 3),
    float(AttributeNames.Phase, 0, 0, 360, 1),
    [AttributeNames.Blend, blendWith(LAST_BANDS_METHOD)],
  ],
  [],
];

export const versionArrayDefinition3: SingleLevelContentType[] = [
  viewport,
  [AttributeNames.Source, source],
  [AttributeNames.Tiling, tiling],
  [AttributeNames.Bands, bands],
  [AttributeNames.Shmuck, [DataEntryFactory.createBoolean(false, AttributeNames.DiscreteGradient), [AttributeNames.ColorCount, colors]]],
];
