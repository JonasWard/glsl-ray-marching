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

export type Color = Triple;

export type Pattern = {
  nesting: Nesting;
  contrast: number;
  /** outermost layer first */
  layers: Layer[];
  pre?: { method: number; spacing: [number, number] };
  post?: { method: number; scale: number };
  origin: Triple;
  zoom: number;
  /** degrees */
  rotation: number;
  colors: Color[];
  discreteGradient: boolean;
};

export const MAX_LAYERS = 3;
export const MAX_COLORS = 10;
