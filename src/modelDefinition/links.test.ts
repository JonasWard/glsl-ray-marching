import { describe, expect, test } from 'bun:test';
import { patternFromState } from '../pattern/fromState';
import { Nesting } from '../pattern/types';
import { parseLink } from './parseLink';
import { CURRENT_VERSION, parserObjects } from './model';
import { getValues, setValues } from './stateValues';

/** the library returns values such as 0.7000000000000001 */
const rounded = (value: any) => JSON.parse(JSON.stringify(value ?? null, (_, v) => (typeof v === 'number' ? Number(v.toFixed(6)) : v)));

const version0Links: { [name: string]: string } = {
  default: 'C9KEPShD0oQ4Q4Q4QAAAGuPofRAOEAcIgBCpQDnoLEsLD_gAB_gABc2Nj_gAASBQVoqI0',
  empty: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQAAHzgf4AAf4AAA',
  gyroid: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQAAPnixLCw_4AAf4AAXNjY_4AAEgUFaKiNA',
  d: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQCAPnixLCw_4AAf4AAXNjY_4AAEgUFaKiNA',
  p: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQEAPnixLCw_4AAf4AAXNjY_4AAEgUFaKiNA',
  perlin: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQGAPnixLCw_4AAf4AAXNjY_4AAEgUFaKiNA',
  neovius: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQIAPnixLCw_4AAf4AAXNjY_4AAEgUFaKiNA',
  mandel: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQKACVixLCw_4AAf4AAXNjY_4AAEgUFaKiNA',
  two: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQQAPnkAXbFiWFh_wAA_wAAubGx_wAAJAoK0VEa',
  three: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQiAPnoAK7YAcGLEsLD_gAB_gABc2Nj_gAASBQVoqI0',
  perl3: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQmAIlwAMfAASuLEsLD_gAB_gABc2Nj_gAASBQVoqI0',
  mandelIn: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQQAPn0AGPFiWFh_wAA_wAAubGx_wAAJAoK0VEa',
  preSin: 'C9KEPShD0oQ4Q4Q4QAAAHzvofRARMAV4AAu3FiWFh_wAA_wAAubGx_wAAJAoK0VEa',
  preCos: 'C9KEPShD0oQ4Q4Q4QAAAHzvofRgJYA4QoAfPAAfOLEsLD_gAB_gABc2Nj_gAASBQVoqI0',
  postSin: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQAAPnwAEqWJYWH_AAD_AAC5sbH_AAAkCgrRURo',
  postCos: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQIAPn4AMeWJYWH_AAD_AAC5sbH_AAAkCgrRURo',
  view: 'C9KEPShD0oREw4Q4QKaASWvofQCAXbixLCw_4AAf4AAXNjY_4AAEgUFaKiNA',
  disc: 'C9KEPShD0oQ4Q4Q4QAAAHzvofQUAXbkAPnViWFh_wAA_wAAubGx_wAAJAoK0VEa',
};

describe('version 0 links', () => {
  Object.entries(version0Links).forEach(([name, link]) =>
    test(`${name} keeps all its settings`, () => {
      const old = rounded(getValues(parserObjects.parser(link)));
      const pattern = rounded(patternFromState(parseLink(link)));

      expect(old.version).toBe(0);
      expect(pattern.nesting).toBe(Nesting.FromCenter);
      expect(pattern.contrast).toBe(0.5);
      expect(pattern.layers.map(({ type, scale, amount, blend }: any) => [type, scale, amount, blend])).toEqual(
        old.Methods['Main Methods'].v.map((layer: any) => [layer.MainMethodEnum, layer.MethodScale, 1, 0])
      );
      expect(pattern.layers.every((l: any) => [...l.rotation, ...l.stretch, ...l.center].every((v: number) => v === 0))).toBe(true);
      expect(pattern.zoom).toBe(old.Viewport['Mouse Position']['Zoom Level']);
      expect(pattern.rotation).toBe(old.Viewport['Mouse Position'].Rotation);
      expect(pattern.origin).toEqual([old.Viewport.Origin.X, old.Viewport.Origin.Y, old.Viewport.Origin.Z]);
      expect(pattern.colors).toEqual(old.Shmuck['Colour Count'].v.map(({ R, G, B }: any) => [R, G, B]));
      expect(pattern.discreteGradient).toBe(old.Shmuck['Discrete Gradient']);

      const { v: pre, s: hasPre } = old.Methods['PreProcessing Methods'];
      expect(pattern.tiling && [pattern.tiling.method, pattern.tiling.strength, pattern.tiling.size]).toEqual(
        hasPre ? [pre.MethodEnumPre, 1, [pre['X Spacing'], pre['Y Spacing']]] : undefined
      );
      const { v: post, s: hasPost } = old.Methods['PostProcessing Methods'];
      expect(pattern.bands && [pattern.bands.method, pattern.bands.strength, pattern.bands.scale]).toEqual(
        hasPost ? [post.MethodEnumPost, 1, post.MethodScale] : undefined
      );
    })
  );

  test('are read as the current version and stay the same from then on', () =>
    Object.values(version0Links).forEach((link) => {
      const state = parseLink(link);
      const converted = parserObjects.stringify(state);
      expect(getValues(state).version).toBe(CURRENT_VERSION);
      expect(rounded(getValues(parseLink(converted)))).toEqual(rounded(getValues(state)));
      expect(parserObjects.stringify(parseLink(converted))).toBe(converted);
    }));
});

test('setValues rounds to what a link can store', () => {
  const state = setValues(parserObjects.parser(), { 'Pattern Source': { s: 0, v: { 'Loop Position': 12.3456789 } } });
  expect(getValues(state)['Pattern Source'].v['Loop Position']).toBe(12.346);
});
