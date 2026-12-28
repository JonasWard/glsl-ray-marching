import { bandsLoop0 } from './bandsLoop0';
import { bandsLoop1 } from './bandsLoop1';
import { layerLoop0 } from './layerLoop0';
import { tilingLoop0 } from './tilingLoop0';
import { BandsLoop, LayerLoop, TilingLoop } from './types';

/** the index is what is stored in a link, only ever append to these lists */
export const layerLoops: LayerLoop[] = [layerLoop0];
export const tilingLoops: TilingLoop[] = [tilingLoop0];
export const bandsLoops: BandsLoop[] = [bandsLoop0, bandsLoop1];

export const getLayerLoop = (index: number): LayerLoop => layerLoops[index] ?? layerLoops[0];
export const getTilingLoop = (index: number): TilingLoop => tilingLoops[index] ?? tilingLoops[0];
export const getBandsLoop = (index: number): BandsLoop => bandsLoops[index] ?? bandsLoops[0];
