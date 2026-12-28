export enum MethodNames {
  Gyroid = 'Gyroid',
  SchwarzD = 'SchwarzD',
  SchwarzP = 'SchwarzP',
  Perlin = 'Perlin',
  Neovius = 'Neovius',
  Mandelbrot = 'Mandelbrot',
  Sin = 'Sine',
  Cos = 'Cosine',
  Complex = 'Rounded',
  Modulus = 'Repeat',
  AlternatingMoldus = 'Mirror',
  SineTile = 'Sine tiles',
  CosineTile = 'Cosine tiles',
  None = 'None',
}

// the order of these lists is what the shader and the links use, only ever append to them
export const mainMethods = [MethodNames.Gyroid, MethodNames.SchwarzD, MethodNames.SchwarzP, MethodNames.Perlin, MethodNames.Neovius, MethodNames.Mandelbrot];
export const preProcessingMethods = [MethodNames.Sin, MethodNames.Cos, MethodNames.Modulus, MethodNames.AlternatingMoldus, MethodNames.Complex, MethodNames.SineTile, MethodNames.CosineTile];
export const postProcessingMethods = [MethodNames.Sin, MethodNames.Cos];

export const MainMethodLabels = mainMethods.map((value, index) => ({ value: index, label: value }));
export const PreProcessingMethodLabels = preProcessingMethods.map((value, index) => ({ value: index, label: value }));
export const PostProcessingMethodLabels = postProcessingMethods.map((value, index) => ({ value: index, label: value }));
