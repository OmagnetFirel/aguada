// Colour conversions used across the app.
//
// sRGB transfer function and primaries: IEC 61966-2-1:1999 (also reproduced
// normatively in W3C CSS Color Module Level 4, "sRGB" predefined colour space).
// CIELAB: ISO/CIE 11664-4:2019 (CIE 1976 L*a*b*), reference white D65.

/** sRGB 8-bit component -> linear-light value in [0, 1]. */
export function srgbToLinear(v8: number): number {
  const c = v8 / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** Linear-light value in [0, 1] -> sRGB 8-bit component (rounded, clamped). */
export function linearToSrgb(l: number): number {
  const x = Math.min(1, Math.max(0, l));
  const c = x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  return Math.round(c * 255);
}

/** Lookup table: 8-bit sRGB -> linear. Built once; used for whole images. */
export const LINEAR_LUT: Float32Array = (() => {
  const t = new Float32Array(256);
  for (let i = 0; i < 256; i++) t[i] = srgbToLinear(i);
  return t;
})();

/** Relative luminance Y (white = 1) from linear sRGB: second row of the
 *  sRGB -> CIE XYZ matrix (ITU-R BT.709 primaries, D65 white). */
export function luminance(rLin: number, gLin: number, bLin: number): number {
  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

const EPS = (6 / 29) ** 3; // 0.008856...
const KAPPA_INV = 3 * (6 / 29) ** 2; // slope of the linear segment of f^-1

function f(t: number): number {
  return t > EPS ? Math.cbrt(t) : t / KAPPA_INV + 4 / 29;
}

function fInv(t: number): number {
  return t > 6 / 29 ? t * t * t : KAPPA_INV * (t - 4 / 29);
}

/** CIE 1976 lightness L* (0..100) from relative luminance Y/Yn. */
export function lightnessFromY(y: number): number {
  return 116 * f(y) - 16;
}

/** Relative luminance Y/Yn from L*. */
export function yFromLightness(l: number): number {
  return fInv((l + 16) / 116);
}

/** L* of an 8-bit sRGB colour. */
export function lightnessOf(r: number, g: number, b: number): number {
  return lightnessFromY(luminance(LINEAR_LUT[r], LINEAR_LUT[g], LINEAR_LUT[b]));
}

/** Neutral grey (8-bit sRGB) with the given L*. */
export function greyForLightness(l: number): number {
  return linearToSrgb(yFromLightness(l));
}

// D65 white in XYZ (Y = 1), as used by sRGB.
const XN = 0.95047;
const ZN = 1.08883;

export type Lab = { L: number; a: number; b: number };

/** 8-bit sRGB -> CIELAB (D65). */
export function srgbToLab(r: number, g: number, b: number): Lab {
  const R = LINEAR_LUT[r];
  const G = LINEAR_LUT[g];
  const B = LINEAR_LUT[b];
  const X = 0.4124 * R + 0.3576 * G + 0.1805 * B;
  const Y = luminance(R, G, B);
  const Z = 0.0193 * R + 0.1192 * G + 0.9505 * B;
  const fx = f(X / XN);
  const fy = f(Y);
  const fz = f(Z / ZN);
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

export function hex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}
