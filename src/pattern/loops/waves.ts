/** goes from 0 to 1 and back while u goes from 0 to 1 */
export const wave = (u: number) => 0.5 - 0.5 * Math.cos(2 * Math.PI * u);

/** 0 at both ends of the loop, 1 as soon as it is further than width away from them */
export const rise = (u: number, width: number) => {
  const x = Math.min(1, Math.max(0, Math.min(u, 1 - u) / width));
  return x * x * (3 - 2 * x);
};
