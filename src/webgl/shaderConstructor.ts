import uniforms from '../Shaders/patternUniforms.glsl?raw';
import tpmsMethods from '../Shaders/tpmsMethodDefinitions.glsl?raw';
import preMethods from '../Shaders/tpmsPreProcessor.glsl?raw';
import tpmsColors from '../Shaders/tpmsColorMethod.glsl?raw';
import main from '../Shaders/patternMain.glsl?raw';
import { getBlendGains, getGridMatrix, getLayerMatrix } from '../pattern/layerMath';
import { Bands, MAX_COLORS, MAX_LAYERS, Nesting, Pattern, Tiling } from '../pattern/types';

/** The shader never changes, a pattern is described by its uniforms only */
export const fragmentShader = [uniforms, tpmsMethods, preMethods, tpmsColors, main].join('\n');

const absentLayer = { type: 0, scale: 1, amount: 0, blendType: 0, blend: 0, rotation: [0, 0, 0], stretch: [0, 0], center: [0, 0] } as Pattern['layers'][number];

const noTiling: Tiling = { method: 0, blendMethod: 0, blend: 0, strength: 0, size: [1, 1], rotation: 0, stretch: [0, 0], shift: [0, 0] };
const noBands: Bands = { method: 0, blendMethod: 0, blend: 0, strength: 0, scale: 1, phase: 0, contrast: 1 };

export const getUniformValues = (pattern: Pattern): { [name: string]: unknown } => {
  const layers = Array.from({ length: MAX_LAYERS }, (_, i) => pattern.layers[i] ?? absentLayer);
  const colors = Array.from({ length: MAX_COLORS }, (_, i) => pattern.colors[Math.min(i, pattern.colors.length - 1)]);

  const { tiling = noTiling, bands = noBands } = pattern;
  const grid = getGridMatrix(tiling);

  return {
    layerType: layers.map((l) => l.type),
    layerBlendType: layers.map((l) => l.blendType),
    layerGains: layers.flatMap(getBlendGains),
    layerAmount: layers.map((l) => l.amount),
    layerScale: layers.map((l) => l.scale),
    layerMatrix: layers.flatMap(getLayerMatrix),
    layerCenter: layers.flatMap((l) => l.center),
    evenNesting: pattern.nesting === Nesting.Even,
    tilingMethod: tiling.method,
    tilingBlendMethod: tiling.blendMethod,
    tilingBlend: tiling.blend,
    tilingStrength: tiling.strength,
    tilingSize: tiling.size,
    tilingShift: tiling.shift,
    tilingGrid: grid.matrix,
    tilingGridInverse: grid.inverse,
    bandsMethod: bands.method,
    bandsBlendMethod: bands.blendMethod,
    bandsBlend: bands.blend,
    bandsStrength: bands.strength,
    bandsScale: bands.scale,
    bandsPhase: (bands.phase * Math.PI) / 180,
    bandsContrast: bands.contrast,
    origin: pattern.origin,
    zoom: pattern.zoom,
    rotation: (pattern.rotation * Math.PI) / 180,
    contrast: pattern.contrast,
    COLORS: colors.flatMap((color) => color.map((v) => v / 255)),
    colorCount: pattern.colors.length,
    discreteGradient: pattern.discreteGradient,
  };
};
