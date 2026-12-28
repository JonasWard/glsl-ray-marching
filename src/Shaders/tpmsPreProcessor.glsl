const float PI = 3.14159265359;

// goes from -.5 to .5 and back again, the same as mirroring every other tile
vec2 mirrorTile(vec2 x) {
  return .5 - abs(mod(x, 2.) - 1.);
}

vec2 roundTile(vec2 x) {
  vec2 q = 2. * mirrorTile(x);
  return dot(q, q) > 1e-9 ? .5 * fgSquircular(q) : vec2(0.);
}

// all methods map the plane into a single tile
vec2 getTile(int method, vec2 p, vec2 size) {
  vec2 x = p / size;
  if (method == 0) return sin(x);
  if (method == 1) return cos(x);
  if (method == 2) return mod(p, size) - size * .5;
  if (method == 3) return size * mirrorTile(x);
  if (method == 4) return size * roundTile(x);
  // unlike the first two, these fill the whole tile
  if (method == 5) return size * .5 * sin(PI * (x - .5));
  return size * .5 * cos(PI * (x - .5));
}

bool isWave(int method) {
  return method < 2 || method > 4;
}

// blending a sine and a cosine with this gain is the same as shifting the phase
float getWaveGain(float blend) {
  return 1. / sqrt(blend * blend + (1. - blend) * (1. - blend));
}
