import { createParserObject } from 'url-safe-bitpacking';
import { verionArrayDefinition0 } from './types/version0';
import { versionArrayDefinition1 } from './types/version1';

export const CURRENT_VERSION = 1;

export const parserObjects = createParserObject([verionArrayDefinition0, versionArrayDefinition1], 16, CURRENT_VERSION);
