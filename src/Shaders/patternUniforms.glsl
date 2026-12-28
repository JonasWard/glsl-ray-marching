varying vec3 uvV;

const int LAYERS = 3;
const int MAX_COLORS = 10;

// layers, outermost first. an amount of 0 means the layer is not there
uniform int layerType[LAYERS];
uniform int layerBlendType[LAYERS];
uniform vec2 layerGains[LAYERS];
uniform float layerAmount[LAYERS];
uniform float layerScale[LAYERS];
uniform mat3 layerMatrix[LAYERS];
uniform vec2 layerCenter[LAYERS];
uniform bool evenNesting;

// a strength of 0 means there is no tiling
uniform int tilingMethod;
uniform int tilingBlendMethod;
uniform float tilingBlend;
uniform float tilingStrength;
uniform vec2 tilingSize;
uniform vec2 tilingShift;
uniform mat2 tilingGrid;
uniform mat2 tilingGridInverse;

// a strength of 0 means there are no bands
uniform int bandsMethod;
uniform int bandsBlendMethod;
uniform float bandsBlend;
uniform float bandsStrength;
uniform float bandsScale;
uniform float bandsPhase;
uniform float bandsContrast;

uniform vec3 origin;
uniform float zoom;
uniform float rotation;
uniform float contrast;

uniform vec3 COLORS[MAX_COLORS];
uniform int colorCount;
uniform bool discreteGradient;
