import { layerLoop0 } from './layerLoop0';
import { LayerLoop } from './types';

/** the index is what is stored in a link, only ever append to this list */
export const layerLoops: LayerLoop[] = [layerLoop0];

export const getLayerLoop = (index: number): LayerLoop => layerLoops[index] ?? layerLoops[0];
