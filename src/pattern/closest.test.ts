import { describe, expect, test } from 'bun:test';
import { findClosestBands, findClosestLayers, findClosestTiling } from './closest';
import { getExploreBands } from './exploreBands';
import { getExploreLayers } from './exploreLayers';
import { getExploreTiling } from './exploreTiling';
import { bandsLoops, layerLoops, tilingLoops } from './loops';

/** each changes the settings a little, the way a user would by hand */
const sections = [
  { name: 'layers', loops: layerLoops, explore: getExploreLayers, find: findClosestLayers, getScale: (v: any) => v[0].scale, edit: (v: any) => (v[0].scale *= 1.1) },
  { name: 'tiling', loops: tilingLoops, explore: getExploreTiling, find: findClosestTiling, getScale: (v: any) => v.size[0], edit: (v: any) => (v.size[0] *= 1.1) },
  { name: 'bands', loops: bandsLoops, explore: getExploreBands, find: findClosestBands, getScale: (v: any) => v.scale, edit: (v: any) => (v.scale *= 1.1) },
] as any[];
// the ends of the tiling and bands loops are off, every setting looks the same there
const positions = Array.from({ length: 20 }, (_, i) => 12 + i * 4);

sections.forEach(({ name, loops, explore, find, getScale, edit }) =>
  describe(`closest ${name}`, () => {
    const loop = loops[loops.length - 1];
    const setting = Object.keys(loop.settings)[1];
    const states = positions.map((position, i) => ({
      position,
      offsets: Object.fromEntries(Object.keys(loop.settings).map((key) => [key, key === setting && i % 2 ? 0.1 : 0])),
    }));

    test('finds a spot that looks the same without knowing where it was', () =>
      states.forEach((state) => {
        const target = explore(loop, state);
        const found = explore(loop, find(loop, target));
        expect(Math.abs(Math.log2(getScale(found) / getScale(target)))).toBeLessThan(0.05);
      }));

    test('stays near the last spot after a small edit', () =>
      states.forEach((state) => {
        const target = structuredClone(explore(loop, state));
        edit(target);
        expect(Math.abs(find(loop, target, state).position - state.position)).toBeLessThan(10);
      }));
  })
);
