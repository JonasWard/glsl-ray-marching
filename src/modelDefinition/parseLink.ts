import { StateDataType } from 'url-safe-bitpacking';
import { convertVersion0 } from './convertVersion0';
import { convertVersion1 } from './convertVersion1';
import { convertVersion2 } from './convertVersion2';
import { AttributeNames } from './enums/attributeNames';
import { CURRENT_VERSION, parserObjects } from './model';

/** each converts to the next version */
const converters = [convertVersion0, convertVersion1, convertVersion2];

/** Reads a link of any version, the result is always the current version */
export const parseLink = (link: string): StateDataType => {
  const state = parserObjects.parser(link);
  return converters.slice((state[AttributeNames.Version] as any).value, CURRENT_VERSION).reduce((converted, convert) => convert(converted), state);
};
