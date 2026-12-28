import { StateDataType } from 'url-safe-bitpacking';
import { Nesting } from '../pattern/types';
import { AttributeNames } from './enums/attributeNames';
import { createState, parserObjects } from './model';
import { getValues, setValues } from './stateValues';
import { SourceType } from './types/sourceType';

/**
 * Version 0 only had manual settings and always nested from the center.
 * Its euler angles and center coordinate were never used, they are left out so the pattern stays the same.
 */
export const convertVersion0 = (state: StateDataType): StateDataType => {
  const { [AttributeNames.Viewport]: viewport, [AttributeNames.Methods]: methods, [AttributeNames.Shmuck]: colors } = getValues(state);
  const mousePosition = viewport[AttributeNames.MousePosition];

  return setValues(createState(1), {
    [AttributeNames.Viewport]: {
      [AttributeNames.CanvasFullScreen]: viewport[AttributeNames.CanvasFullScreen],
      [AttributeNames.WorldOrigin]: viewport[AttributeNames.WorldOrigin],
      [AttributeNames.MousePosition]: {
        [AttributeNames.Rotation]: mousePosition[AttributeNames.Rotation],
        [AttributeNames.ZoomLevel]: mousePosition[AttributeNames.ZoomLevel],
      },
    },
    [AttributeNames.Source]: {
      s: SourceType.Manual,
      v: {
        [AttributeNames.Nesting]: Nesting.FromCenter,
        [AttributeNames.Contrast]: 0.5,
        [AttributeNames.Layers]: methods[AttributeNames.MainMethods],
      },
    },
    [AttributeNames.Methods]: {
      [AttributeNames.PreProcessingMethods]: methods[AttributeNames.PreProcessingMethods],
      [AttributeNames.PostProcessingMethods]: methods[AttributeNames.PostProcessingMethods],
    },
    [AttributeNames.Shmuck]: colors,
  });
};

/** Reads a link of any version, the result is always the current version */
export const parseLink = (link: string): StateDataType => {
  const state = parserObjects.parser(link);
  return (state[AttributeNames.Version] as any).value === 0 ? convertVersion0(state) : state;
};
