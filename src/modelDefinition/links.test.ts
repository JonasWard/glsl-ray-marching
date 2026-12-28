import { describe, expect, test } from 'bun:test';
import { colorPresets } from '../pattern/colorPresets';
import { patternFromState } from '../pattern/fromState';
import { Nesting } from '../pattern/types';
import { convertVersion1 } from './convertVersion1';
import { parseLink } from './parseLink';
import { createState, CURRENT_VERSION, parserObjects } from './model';
import { getValues, setValues } from './stateValues';
import { SourceType } from './types/sourceType';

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

const version1Links: { [name: string]: string } = {
  v1default: 'G9KEPShD0oQAAAHzgBhqGRkZGQGAIKWAPUP_-3H_5J5zIpW',
  ex48: 'G9KEPShD0oQAAAHzgC7gGRkZGQGAIKWAPUP_-3H_5J5zIpW',
  ex70: 'G9KEPShD0oQAAAHzgERcIxkeEYGAIKWAPUP_-3H_5J5zIpW',
  ex0: 'G9KEPShD0oQAAAHzgAAAGRkZGQGAIKWAPUP_-3H_5J5zIpW',
  hand33: 'G9KEPShD0oQAAAHztIgAKZ_RPzzmTT71Yw16KY2GqMNNIA5b9GfPTBE7WzW1oQc0YaOw0yADXBrR89RRUaAVutuCWlhrjDWQYAgpYA9Q__7cf_knnMilY',
  hand62: 'G9KEPShD0oQAAAHztIgAMr_ReU0YCRedGQX3Xx2LAsRuQBDIoE5TRfBGRUZxfJfSYWGvfwgEDQERlNGb0XvRjJ9V8tk-y_7wYAgpYA9Q__7cf_knnMilY',
  pre0: 'G9KEPShD0oQAAAHzgAu4GRkZGSAImAK8DAEFLAHqH__bj_8k85kUr',
  pre1: 'G9KEPShD0oQAAAHzgAu4GRkZGSQEsAcIDAEFLAHqH__bj_8k85kUr',
  pre2: 'G9KEPShD0oQAAAHzgAu4GRkZGSgO2AV4DAEFLAHqH__bj_8k85kUr',
  pre3: 'G9KEPShD0oQAAAHzgAu4GRkZGSwMgAiYDAEFLAHqH__bj_8k85kUr',
  pre4: 'G9KEPShD0oQAAAHzgAu4GRkZGTASwAdsDAEFLAHqH__bj_8k85kUr',
  post0: 'G9KEPShD0oQAAAHzgAu4GRkZGRAASowBBSwB6h__24__JPOZFKw',
  post1: 'G9KEPShD0oQAAAHzgAu4GRkZGRgAlYwBBSwB6h__24__JPOZFKw',
  both: 'G9KEPShD0oQAAAHzgBhqGRkZGSwZAAoowAMcYAgpYA9Q__7cf_knnMilY',
  view1: 'G9R4POnD0YoKaANRgBOIGRkZGQGAIKWAPUP_-3H_5J5zIpW',
};

const version2Links: { [name: string]: string } = {
  v2default: 'K9KEPShD0oQAAAHzgBhqGRkZGShgCClgD1D__tx_-SecyKVg',
  v2bands30: 'K9KEPShD0oQAAAHzgBhqGRkZGSADqYMjIMAQUsAeof_9uP_yTzmRSs',
  v2bands62: 'K9KEPShD0oQAAAHzgBhqGRkZGSAHkYPC0MAQUsAeof_9uP_yTzmRSs',
  v2bandsHand: 'K9KEPShD0oQAAAHzgBhqGRkZGSdeAANoyElgwBBSwB6h__24__JPOZFKw',
  v2tiling44: 'K9KEPShD0oQAAAHzgBhqGRkZGQAVfAyMjJDAEFLAHqH__bj_8k85kUr',
  v2tilingHand: 'K9KEPShD0oQAAAHzgBhqGRkZGRnCAtUBBoqApLA-glgAQwBBSwB6h__24__JPOZFKw',
  v2both: 'K9KEPShD0oQAAAHzgDW2GRkZGQAiLgyMjIAJxAZGQYAgpYA9Q__7cf_knnMilY',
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
});

describe('version 1 links', () => {
  Object.entries(version1Links).forEach(([name, link]) =>
    test(`${name} keeps all its settings`, () => {
      const old = rounded(getValues(parserObjects.parser(link)));
      const state = rounded(getValues(parseLink(link)));

      expect(old.version).toBe(1);
      ['Viewport', 'Pattern Source', 'Shmuck'].forEach((section) => expect(state[section]).toEqual(old[section]));

      const { v: pre, s: hasPre } = old.Methods['PreProcessing Methods'];
      expect(state.Tiling.s).toBe(hasPre ? SourceType.Manual : SourceType.Off);
      if (hasPre) expect(state.Tiling.v).toMatchObject({ ...pre, Strength: 1 });
      const { v: post, s: hasPost } = old.Methods['PostProcessing Methods'];
      expect(state.Bands.s).toBe(hasPost ? SourceType.Manual : SourceType.Off);
      if (hasPost) expect(state.Bands.v).toMatchObject({ ...post, Strength: 1, Phase: 0 });
    })
  );

  test('with a canvas that is too large get the largest one there is', () => {
    const state = setValues(createState(1), { Viewport: { 'Canvas Full Screen': { s: false, v: { 'Canvas Width': 4200, 'Canvas Height': 300 } } } });
    const converted: any = getValues(convertVersion1(state));
    expect(converted.Viewport['Canvas Full Screen'].v).toEqual({ 'Canvas Width': 4096, 'Canvas Height': 300 });
  });
});

describe('version 2 links', () =>
  Object.entries(version2Links).forEach(([name, link]) =>
    test(`${name} keeps all its settings`, () => {
      const old = rounded(getValues(parserObjects.parser(link)));
      const state = rounded(getValues(parseLink(link)));

      expect(old.version).toBe(2);
      ['Viewport', 'Pattern Source', 'Tiling', 'Shmuck'].forEach((section) => expect(state[section]).toEqual(old[section]));
      expect(state.Bands).toEqual(old.Bands.s === SourceType.Manual ? { ...old.Bands, v: { ...old.Bands.v, Contrast: 1 } } : old.Bands);
      if (old.Bands.s === SourceType.Explore) expect(patternFromState(parseLink(link)).bands!.contrast).toBe(1);
    })
  ));

test('old links are read as the current version and stay the same from then on', () =>
  Object.values({ ...version0Links, ...version1Links, ...version2Links }).forEach((link) => {
    const state = parseLink(link);
    const converted = parserObjects.stringify(state);
    expect(getValues(state).version).toBe(CURRENT_VERSION);
    expect(rounded(getValues(parseLink(converted)))).toEqual(rounded(getValues(state)));
    expect(parserObjects.stringify(parseLink(converted))).toBe(converted);
  }));

test.each([1, 2, 1080, 4095, 4096])('a canvas of %d pixels can be stored', (size) => {
  const canvas = { s: false, v: { 'Canvas Width': size, 'Canvas Height': size } };
  const link = parserObjects.stringify(setValues(parserObjects.parser(), { Viewport: { 'Canvas Full Screen': canvas } }));
  expect(getValues(parseLink(link)).Viewport['Canvas Full Screen']).toEqual(canvas);
});

test('every color preset can be stored', () =>
  colorPresets.forEach(({ colors }) => {
    const v = colors.map(([R, G, B]) => ({ R, G, B }));
    const link = parserObjects.stringify(setValues(parserObjects.parser(), { Shmuck: { 'Colour Count': { s: v.length, v } } }));
    expect(getValues(parseLink(link)).Shmuck['Colour Count']).toEqual({ s: v.length, v });
  }));

test('setValues rounds to what a link can store', () => {
  const state = setValues(parserObjects.parser(), { 'Pattern Source': { s: 0, v: { 'Loop Position': 12.3456789 } } });
  expect(getValues(state)['Pattern Source'].v['Loop Position']).toBe(12.346);
});
