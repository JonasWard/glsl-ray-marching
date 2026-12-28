import { loop0 } from './loop0';
import { Loop } from './types';

/** the index is what is stored in a link, only ever append to this list */
export const loops: Loop[] = [loop0];

export const getLoop = (index: number): Loop => loops[index] ?? loops[0];
