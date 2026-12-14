import { LINEAR_LUT, greyForLightness, lightnessFromY, luminance } from './color';

export type Img = { data: Uint8ClampedArray; width: number; height: number };

/** Per-pixel CIE L* of an RGBA image. */
export function lightnessMap(img: Img): Float32Array {
  const n = img.width * img.height;
  const out = new Float32Array(n);
  const d = img.data;
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    out[i] = lightnessFromY(luminance(LINEAR_LUT[d[p]], LINEAR_LUT[d[p + 1]], LINEAR_LUT[d[p + 2]]));
  }
  return out;
}

/** Separable box blur (two passes per axis approximate a Gaussian). */
export function blur(src: Float32Array, w: number, h: number, radius: number): Float32Array {
  if (radius < 1) return src;
  let a = src.slice();
  let b = new Float32Array(a.length);
  for (let pass = 0; pass < 2; pass++) {
    // horizontal
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        let s = 0;
        let c = 0;
        for (let k = -radius; k <= radius; k++) {
          const xx = x + k;
          if (xx >= 0 && xx < w) {
            s += a[row + xx];
            c++;
          }
        }
        b[row + x] = s / c;
      }
    }
    // vertical
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) {
        let s = 0;
        let c = 0;
        for (let k = -radius; k <= radius; k++) {
          const yy = y + k;
          if (yy >= 0 && yy < h) {
            s += b[yy * w + x];
            c++;
          }
        }
        a[y * w + x] = s / c;
      }
    }
  }
  return a;
}

/** Value at quantile q (0..1) of the samples. */
export function quantile(values: Float32Array, q: number): number {
  const s = Float32Array.from(values).sort();
  if (s.length === 0) return 0;
  const i = Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))));
  return s[i];
}

export type ValueStudy = {
  /** band per pixel: 0 = lightest (paper), bands-1 = darkest */
  band: Uint8Array;
  bands: number;
  /** L* thresholds between bands, descending; length bands-1 */
  thresholds: number[];
  /** share of the image in each band, 0..1 */
  share: number[];
};

/**
 * Split the image into `bands` value groups with equal L* steps between the
 * image's own light and dark ends (2nd and 98th percentiles, so a few stray
 * pixels do not stretch the scale).
 */
export function valueStudy(L: Float32Array, bands: number): ValueStudy {
  const hi = quantile(L, 0.98);
  const lo = quantile(L, 0.02);
  const span = Math.max(1, hi - lo);
  const thresholds: number[] = [];
  for (let k = 1; k < bands; k++) thresholds.push(hi - (span * k) / bands);
  const band = new Uint8Array(L.length);
  const counts = new Array(bands).fill(0);
  for (let i = 0; i < L.length; i++) {
    let k = 0;
    while (k < thresholds.length && L[i] < thresholds[k]) k++;
    band[i] = k;
    counts[k]++;
  }
  return { band, bands, thresholds, share: counts.map((c) => c / Math.max(1, L.length)) };
}

/**
 * Simplifying blurs away thin highlights, but in watercolour those are exactly
 * the whites that must be reserved. Put back into band 0 every pixel whose
 * unblurred L* is light enough for it.
 */
export function keepWhites(study: ValueStudy, rawL: Float32Array): ValueStudy {
  if (study.bands < 2) return study;
  const t = study.thresholds[0];
  const band = study.band.slice();
  const counts = new Array(study.bands).fill(0);
  for (let i = 0; i < band.length; i++) {
    if (rawL[i] >= t) band[i] = 0;
    counts[band[i]]++;
  }
  return { ...study, band, share: counts.map((c) => c / Math.max(1, band.length)) };
}

/** Display L* for each band: evenly spaced from paper white to a deep dark. */
export function bandLightness(bands: number): number[] {
  if (bands === 1) return [96];
  return Array.from({ length: bands }, (_, k) => 96 - (k * (96 - 18)) / (bands - 1));
}

/** Greyscale rendering of a value study. */
export function renderBands(study: ValueStudy): Uint8ClampedArray {
  const greys = bandLightness(study.bands).map(greyForLightness);
  const out = new Uint8ClampedArray(study.band.length * 4);
  for (let i = 0, p = 0; i < study.band.length; i++, p += 4) {
    const g = greys[study.band[i]];
    out[p] = out[p + 1] = out[p + 2] = g;
    out[p + 3] = 255;
  }
  return out;
}
