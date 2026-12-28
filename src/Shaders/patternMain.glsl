float getMethod(int type, vec3 p, float scale) {
  if (type == 0) return sdGyroid(p, scale);
  if (type == 1) return sdSchwarzD(p, scale);
  if (type == 2) return sdSchwarzP(p, scale);
  if (type == 3) return sdPerlin(p, scale);
  if (type == 4) return sdNeovius(p, scale);
  return sdMandelbrot(p, scale);
}

// how far an inner layer can shift the coordinates of the layer around it
const float NESTING_REACH = 4.;

// inner is the value of the layer nested inside this one, 1 has no effect
float getLayer(int i, vec3 p, float inner, vec3 shiftDirection) {
  vec3 q = layerMatrix[i] * (p - vec3(layerCenter[i], 0.));
  float scale = layerScale[i];
  if (evenNesting) q += shiftDirection * (inner - 1.) * NESTING_REACH;
  else scale *= inner;

  float d = 0.;
  if (layerGains[i].x > 0.) d += layerGains[i].x * getMethod(layerType[i], q, scale);
  if (layerGains[i].y > 0.) d += layerGains[i].y * getMethod(layerBlendType[i], q, scale);
  return d;
}

float getMainDistance(vec3 p) {
  float inner = 1.;
  if (layerAmount[2] > 0.) inner = mix(1., getLayer(2, p, 1., vec3(0.)), layerAmount[2]);
  if (layerAmount[1] > 0.) inner = mix(1., getLayer(1, p, inner, vec3(.8, -.5, .33)), layerAmount[1]);
  else inner = 1.;
  return getLayer(0, p, inner, vec3(-.5, .75, .43));
}

vec2 applyTiling(vec2 p) {
  if (tilingStrength <= 0.) return p;
  vec2 q = tilingGrid * p + tilingShift * tilingSize;
  vec2 tile = getTile(tilingMethod, q, tilingSize);
  if (tilingBlend > 0. && tilingMethod != tilingBlendMethod) {
    tile = mix(tile, getTile(tilingBlendMethod, q, tilingSize), tilingBlend);
    if (isWave(tilingMethod) && isWave(tilingBlendMethod)) tile *= getWaveGain(tilingBlend);
  }
  return mix(p, tilingGridInverse * tile, tilingStrength);
}

float getBand(int method, float x) {
  return method == 0 ? sin(x) : cos(x);
}

float applyBands(float d) {
  if (bandsStrength <= 0.) return d;
  float x = d / bandsScale + bandsPhase;
  float band = getBand(bandsMethod, x);
  if (bandsBlend > 0. && bandsMethod != bandsBlendMethod) band = mix(band, getBand(bandsBlendMethod, x), bandsBlend) * getWaveGain(bandsBlend);
  return mix(d, band * bandsContrast, bandsStrength);
}

void main() {
  vec2 p = origin.xy + rotate(uvV.xy * zoom - origin.xy, rotation);
  float d = applyBands(getMainDistance(vec3(applyTiling(p), origin.z)));

  gl_FragColor = vec4(getColorForDistance(.5 + d * contrast), 1.);
}
