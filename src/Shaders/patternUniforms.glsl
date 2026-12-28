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

// -1 when not used
uniform int preMethod;
uniform vec2 preSpacing;
uniform int postMethod;
uniform float postScale;

uniform vec3 origin;
uniform float zoom;
uniform float rotation;
uniform float contrast;

uniform vec3 COLORS[MAX_COLORS];
uniform int colorCount;
uniform bool discreteGradient;
