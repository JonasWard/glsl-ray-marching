import { describe, expect, test } from 'bun:test';
import { AttributeNames } from '../modelDefinition/enums/attributeNames';
import { parserObjects } from '../modelDefinition/model';
import { setValues } from '../modelDefinition/stateValues';
import { SourceType } from '../modelDefinition/types/sourceType';
import { getPositionForSlider, getSliderForPosition } from './explore';
import { patternFromState } from './fromState';
import { getGridMatrix } from './layerMath';
import { bandsLoops, tilingLoops } from './loops';
import { bandsToValues, tilingToValues } from './toState';
import { Bands, Tiling } from './types';

const positions = Array.from({ length: 201 }, (_, i) => i / 2);
/** a finished or useless blend can be stored as a single method */
const getMethods = ({ method, blendMethod, blend }: Tiling | Bands) => (blend < 5e-4 ? [method] : blend > 1 - 5e-4 ? [blendMethod] : [method, blendMethod]);

const sections = [
  {
    attribute: AttributeNames.Tiling,
    loops: tilingLoops,
    get: (state: any) => patternFromState(state).tiling!,
    toValues: (v: any) => tilingToValues(v),
    toNumbers: (v: any) => [v.strength, ...v.size, ...v.shift, ...getGridMatrix(v).matrix],
  },
  {
    attribute: AttributeNames.Bands,
    loops: bandsLoops,
    get: (state: any) => patternFromState(state).bands!,
    toValues: (v: any) => bandsToValues(v),
    toNumbers: (v: any) => [v.strength, v.scale, v.phase, v.contrast],
  },
];

sections.forEach(({ attribute, loops, get, toValues, toNumbers }) =>
  loops.forEach((loop, index) =>
    describe(`${attribute} loop ${index}`, () => {
      const at = (position: number) =>
        setValues(parserObjects.parser(), { [attribute]: { s: SourceType.Explore, v: { Loop: index, 'Loop Position': position } } });

      test('starts and ends at off', () => [0, 100].forEach((position) => expect(get(at(position)).strength).toBe(0)));

      test('has a pace that covers the whole loop', () => {
        expect([loop.pace[0], loop.pace[loop.pace.length - 1]]).toEqual([0, 100]);
        loop.pace.slice(1).forEach((v, i) => expect(v).toBeGreaterThan(loop.pace[i]));
        positions.forEach((v) => expect(getSliderForPosition(loop, getPositionForSlider(loop, v / 100))).toBeCloseTo(v / 100, 9));
      });

      test('can be continued by hand anywhere', () =>
        positions.forEach((position) => {
          const explore = get(at(position));
          const manual = setValues(at(position), { [attribute]: { s: SourceType.Manual, v: toValues(explore) } } as any);
          const result = get(manual);

          // strength 0 hides which method it is
          if (explore.strength > 0 && explore.method !== explore.blendMethod) expect(getMethods(result)).toEqual(getMethods(explore));
          toNumbers(result).forEach((v, i) => expect(Math.abs(v - toNumbers(explore)[i])).toBeLessThan(1e-3));
          expect(parserObjects.stringify(parserObjects.parser(parserObjects.stringify(manual)))).toBe(parserObjects.stringify(manual));
        }));
    })
  )
);
