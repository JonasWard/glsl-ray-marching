import { describe, expect, test } from 'bun:test';
import { parserObjects } from '../modelDefinition/model';
import { getValues, setValues } from '../modelDefinition/stateValues';
import { getOffsets, getPositionForSlider, getSettings, getSliderForPosition } from './explore';
import { getExploreLayers } from './exploreLayers';
import { patternFromState } from './fromState';
import { getBlendGains, getLayerMatrix } from './layerMath';
import { layerLoops } from './loops';
import { manualValuesFromPattern } from './toState';
import { Layer } from './types';

/** the library returns values such as 0.7000000000000001 */
const rounded = (value: any) => JSON.parse(JSON.stringify(value ?? null, (_, v) => (typeof v === 'number' ? Number(v.toFixed(6)) : v)));

const offsets = { complexity: 0, intensity: 0, distortion: 0, misalignment: 0 };
const positions = Array.from({ length: 201 }, (_, i) => i / 2);
/** everything that has an influence on the image */
const toNumbers = (l: Layer) => [l.scale, l.amount, ...getBlendGains(l), ...getLayerMatrix(l), ...l.center];
const largestDifference = (a: Layer[], b: Layer[]) =>
  Math.max(...a.flatMap((layer, i) => toNumbers(layer).map((v, n) => Math.abs(v - toNumbers(b[i])[n]))));

layerLoops.forEach((loop, index) =>
  describe(`loop ${index}`, () => {
    const at = (position: number) => getExploreLayers(loop, { position, offsets });

    test('ends where it starts', () => expect(largestDifference(at(0), at(100))).toBeLessThan(1e-9));

    test('does not jump at the presets', () =>
      loop.presets.forEach((_, i) => {
        const position = ((i + 1) / loop.presets.length) * 100;
        const [before, after] = [at(position - 1e-6), at(position + 1e-6)];
        // a layer that just appeared has no amount yet, and blends change their name from b to a
        const shared = Math.min(before.length, after.length);
        const withoutGains = (layers: Layer[]) => layers.slice(0, shared).map((l) => ({ ...l, blend: 0 }));
        expect(largestDifference(withoutGains(before), withoutGains(after))).toBeLessThan(1e-4);
        [...before, ...after].filter((_, n) => n % before.length >= shared).forEach((l) => expect(l.amount).toBeLessThan(1e-4));
      }));

    test('has a pace that covers the whole loop', () => {
      expect([loop.pace[0], loop.pace[loop.pace.length - 1]]).toEqual([0, 100]);
      loop.pace.slice(1).forEach((v, i) => expect(v).toBeGreaterThan(loop.pace[i]));
      positions.forEach((v) => expect(getSliderForPosition(loop, getPositionForSlider(loop, v / 100))).toBeCloseTo(v / 100, 9));
    });

    test('keeps the settings when only the position changes', () => {
      const settings = getSettings(loop, { position: 20, offsets });
      const moved = getSettings(loop, { position: 70, offsets: getOffsets(loop, 70, settings) });
      Object.entries(settings).forEach(([name, v]) => expect(moved[name as keyof typeof moved]).toBeCloseTo(v, 9));
    });

    test('can be continued by hand anywhere', () =>
      positions.forEach((position) => {
        const explore = setValues(parserObjects.parser(), { 'Pattern Source': { s: 0, v: { Loop: index, 'Loop Position': position, 'Misalignment Offset': 1 } } });
        const pattern = patternFromState(explore);
        const manual = setValues(explore, { 'Pattern Source': { s: 1, v: manualValuesFromPattern(pattern) } } as any);
        const result = patternFromState(manual);
        const link = parserObjects.stringify(manual);

        expect(result.layers.length).toBe(pattern.layers.length);
        expect(largestDifference(pattern.layers, result.layers)).toBeLessThan(2e-3);
        expect([result.nesting, result.contrast]).toEqual([pattern.nesting, pattern.contrast]);
        expect(link.length).toBeLessThan(150);
        expect(rounded(getValues(parserObjects.parser(link)))).toEqual(rounded(getValues(manual)));
      }));
  })
);
