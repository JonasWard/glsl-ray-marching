import { StateDataType } from 'url-safe-bitpacking';
import { AttributeNames } from './enums/attributeNames';
import { createState } from './model';
import { getValues, setValues } from './stateValues';
import { SourceType } from './types/sourceType';
import { MAX_CANVAS_SIZE } from './types/version2';

const convertCanvas = ({ s, v }: any) => ({
  s,
  v: Object.fromEntries(Object.entries<number>(v).map(([name, size]) => [name, Math.min(size, MAX_CANVAS_SIZE)])),
});

/** To version 2. Pre- and post-processing were either off or fully on, and could only be set by hand */
export const convertVersion1 = (state: StateDataType): StateDataType => {
  const {
    [AttributeNames.Viewport]: viewport,
    [AttributeNames.Source]: source,
    [AttributeNames.Methods]: methods,
    [AttributeNames.Shmuck]: colors,
  } = getValues(state);
  const toManual = ({ s: isOn, v }: any) => (isOn ? { s: SourceType.Manual, v: { ...v, [AttributeNames.Strength]: 1 } } : { s: SourceType.Off });

  return setValues(createState(2), {
    [AttributeNames.Viewport]: { ...viewport, [AttributeNames.CanvasFullScreen]: convertCanvas(viewport[AttributeNames.CanvasFullScreen]) },
    [AttributeNames.Source]: source,
    [AttributeNames.Tiling]: toManual(methods[AttributeNames.PreProcessingMethods]),
    [AttributeNames.Bands]: toManual(methods[AttributeNames.PostProcessingMethods]),
    [AttributeNames.Shmuck]: colors,
  });
};
