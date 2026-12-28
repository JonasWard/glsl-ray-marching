import { createParserObject, StateDataType } from 'url-safe-bitpacking';
import { AttributeNames } from './enums/attributeNames';
import { verionArrayDefinition0 } from './types/version0';
import { versionArrayDefinition1 } from './types/version1';
import { versionArrayDefinition2 } from './types/version2';

export const CURRENT_VERSION = 2;

export const parserObjects = createParserObject([verionArrayDefinition0, versionArrayDefinition1, versionArrayDefinition2], 16, CURRENT_VERSION);

/** A state of this version, with only default values */
export const createState = (version: number): StateDataType => {
  const state = parserObjects.parser();
  return parserObjects.updater(state, { ...(state[AttributeNames.Version] as any), value: version });
};
