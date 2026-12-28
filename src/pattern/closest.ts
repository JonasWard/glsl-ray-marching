import { clamp, ExploreState, getOffsets, getSettings } from './explore';
import { getExploreBands } from './exploreBands';
import { getExploreLayers } from './exploreLayers';
import { getExploreTiling } from './exploreTiling';
import { getGridMatrix, getLayerMatrix } from './layerMath';
import { BaseLoop, Settings } from './loops/types';
import { Bands, Layer, MAX_LAYERS, Tiling } from './types';

// These describe settings as numbers, the closer the numbers of two settings the more they look alike.
// How strongly something counts is a matter of taste, it is not stored in links and can always change.

const getShares = (method: number, blendMethod: number, blend: number) =>
  Array.from({ length: 7 }, (_, i) => (i === method ? 1 - blend : 0) + (i === blendMethod ? blend : 0));

const describeLayers = (layers: Layer[]): number[] =>
  Array.from({ length: MAX_LAYERS }, (_, i) => layers[i]).flatMap((l) =>
    l
      ? [
          1.4,
          1.4 * Math.log2(l.scale),
          ...getLayerMatrix(l),
          ...l.center.map((v) => 0.22 * v * l.scale),
          ...getShares(l.type, l.blendType, l.blend),
        ].map((v) => v * l.amount)
      : Array(20).fill(0)
  );

const describeTiling = (t: Tiling): number[] =>
  [
    1.4,
    ...t.size.map((v) => 1.4 * Math.log2(v)),
    ...getGridMatrix(t).matrix,
    ...t.shift,
    ...getShares(t.method, t.blendMethod, t.blend),
  ].map((v) => v * t.strength);

const describeBands = (b: Bands): number[] =>
  [1.4, 1.4 * Math.log2(b.scale), 2 * b.contrast, (b.phase * Math.PI) / 180, ...getShares(b.method, b.blendMethod, b.blend)].map((v) => v * b.strength);

/** The position, followed by all settings. Everything is between 0 and 1 */
type Spot = { values: number[]; cost: number };

const createSearch =
  <Name extends string, L extends BaseLoop<Name>, S>(explore: (loop: L, state: ExploreState<Name>) => S, describe: (settings: S) => number[]) =>
  /** The spot on the loop that looks the most like the target. Stays near the last one when that is about as good */
  (loop: L, target: S, last?: ExploreState<Name>): ExploreState<Name> => {
    const names = Object.keys(loop.settings) as Name[];
    const goal = describe(target);

    const toState = ([position, ...settings]: number[]): ExploreState<Name> => ({
      position: position * 100,
      offsets: getOffsets(loop, position * 100, Object.fromEntries(names.map((name, i) => [name, settings[i]])) as Settings<Name>),
    });
    const toSpot = (values: number[]): Spot => {
      const state = toState(values);
      const distance = describe(explore(loop, state)).reduce((sum, v, i) => sum + (v - goal[i]) ** 2, 0);
      // of spots that look the same, the one with the smallest changes to the loop is the best
      return { values, cost: distance + 0.001 * Object.values<number>(state.offsets).reduce((sum, v) => sum + v * v, 0) };
    };
    const fromState = (state: ExploreState<Name>) => toSpot([state.position / 100, ...names.map((name) => getSettings(loop, state)[name])]);

    // changes one value at a time, in ever smaller steps
    const improve = (spot: Spot, firstStep: number, lastStep: number): Spot => {
      for (let step = firstStep; step > lastStep; step /= 2)
        spot.values.forEach((_, i) =>
          [-step, step].forEach((change) => {
            const next = toSpot(spot.values.map((v, j) => (j === i ? clamp(v + (i ? change : change / 20)) : v)));
            if (next.cost < spot.cost) spot = next;
          })
        );
      return spot;
    };
    const refine = (spot: Spot, rounds = 8): Spot => {
      const next = improve(spot, 0.2, 0.0005);
      return rounds > 1 && next.cost < spot.cost * 0.9 ? refine(next, rounds - 1) : next;
    };

    const offsets = Object.fromEntries(names.map((name) => [name, 0])) as Settings<Name>;
    const starts = Array.from({ length: 64 }, (_, i) => improve(fromState({ position: (i / 64) * 100, offsets }), 0.4, 0.09));
    const byCost = (a: Spot, b: Spot) => a.cost - b.cost;
    const promising = starts.sort(byCost).slice(0, 3);
    const [best] = promising.map((spot) => refine(spot)).sort(byCost);
    const near = last && refine(fromState(last));

    return toState((near && near.cost <= best.cost * 1.1 + 0.01 ? near : best).values);
  };

export const findClosestLayers = createSearch(getExploreLayers, describeLayers);
export const findClosestTiling = createSearch(getExploreTiling, describeTiling);
export const findClosestBands = createSearch(getExploreBands, describeBands);
