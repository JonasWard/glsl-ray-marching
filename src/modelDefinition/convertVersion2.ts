import { StateDataType } from 'url-safe-bitpacking';
import { AttributeNames } from './enums/attributeNames';
import { createState } from './model';
import { getValues, setValues } from './stateValues';
import { SourceType } from './types/sourceType';

/** To version 3. Bands always had full contrast before */
export const convertVersion2 = (state: StateDataType): StateDataType => {
  const { [AttributeNames.Version]: _, ...values } = getValues(state);
  const { s, v } = values[AttributeNames.Bands];
  const bands = s === SourceType.Manual ? { s, v: { ...v, [AttributeNames.Contrast]: 1 } } : { s, v };

  return setValues(createState(3), { ...values, [AttributeNames.Bands]: bands });
};
