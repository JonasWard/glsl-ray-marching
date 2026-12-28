export type Triple<T = number> = [T, T, T];

/** One nested method. Everything is a plain value, so Explore and Manual can share it. */
export type Layer = {
  /** index into `mainMethods` */
  type: number;
  scale: number;
  /** 0: the layer has no effect, 1: fully present. The outermost layer is always present */
  amount: number;
  /** second method this layer is blended with, 0: only `type`, 1: only `blendType` */
  blendType: number;
  blend: number;
  /** rotation vector in degrees: direction is the axis, length the angle */
  rotation: Triple;
  /** stretch along x and y in octaves, z compensates so the overall size stays the same */
  stretch: [number, number];
  /** point the layer is rotated, stretched and scaled around */
  center: [number, number];
};

export enum Nesting {
  /** multiplies the coordinates of the surrounding layer, the effect grows with the distance to its center */
  FromCenter,
  /** shifts the coordinates of the surrounding layer, the effect is the same everywhere */
  Even,
}

/** Folds the space before the pattern is drawn in it */
export type Tiling = {
  /** index into `preProcessingMethods` */
  method: number;
  blendMethod: number;
  blend: number;
  /** 0: no effect */
  strength: number;
  /** of one tile */
  size: [number, number];
  /** degrees, of the grid. The pattern inside the tiles does not turn */
  rotation: number;
  /** octaves, of the grid */
  stretch: [number, number];
  /** in tiles */
  shift: [number, number];
};

/** Turns the smooth result into stripes */
export type Bands = {
  /** index into `postProcessingMethods` */
  method: number;
  blendMethod: number;
  blend: number;
  /** 0: no effect */
  strength: number;
  /** the smaller the scale, the more bands */
  scale: number;
  /** degrees */
  phase: number;
  /** how far the bands reach towards the first and last color. At 1 they mostly show only those two */
  contrast: number;
};

export type Color = Triple;

export type Pattern = {
  nesting: Nesting;
  contrast: number;
  /** outermost layer first */
  layers: Layer[];
  tiling?: Tiling;
  bands?: Bands;
  origin: Triple;
  zoom: number;
  /** degrees */
  rotation: number;
  colors: Color[];
  discreteGradient: boolean;
};

export const MAX_LAYERS = 3;
export const MAX_COLORS = 10;
