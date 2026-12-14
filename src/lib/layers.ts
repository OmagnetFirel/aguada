import { LINEAR_LUT, greyForLightness, linearToSrgb } from './color';
import { bandLightness, type Img, type ValueStudy } from './values';

export type Reserve = {
  /** pixel indices of this white shape */
  pixels: number[];
  area: number;
  /** mean width in px, estimated as 2·area / perimeter */
  width: number;
  /** bounding box */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  advice: 'mask' | 'paint-around';
};

export type Wash = {
  /** 1-based wash number; covers every pixel with band >= step */
  step: number;
  /** share of the image this wash covers, 0..1 */
  coverage: number;
  /** share of the image that ends at this value (band === step) */
  finalShare: number;
  /** mean colour (8-bit sRGB) of the pixels that end at this wash */
  color: [number, number, number];
};

export type LayerPlan = { reserves: Reserve[]; washes: Wash[]; reservedShare: number };

export type PlanOptions = {
  /** shapes narrower than this (px) are suggested for masking fluid */
  maskWidth: number;
  /** shapes smaller than this (px) are ignored as noise */
  minArea: number;
};

export function defaultPlanOptions(w: number, h: number): PlanOptions {
  const short = Math.min(w, h);
  return { maskWidth: Math.max(3, short * 0.025), minArea: Math.max(4, Math.round(short * short * 0.00005)) };
}

/**
 * Light-to-dark plan for transparent watercolour. Band 0 is left as paper;
 * wash k covers every area whose final value is band k or darker, so each
 * wash is laid over the previous ones (glazing) and only ever darkens.
 */
export function planLayers(img: Img, study: ValueStudy, opts: PlanOptions): LayerPlan {
  const { width: w, height: h } = img;
  const n = w * h;
  const { band, bands } = study;

  const washes: Wash[] = [];
  for (let k = 1; k < bands; k++) {
    let cover = 0;
    let fin = 0;
    let r = 0;
    let g = 0;
    let b = 0;
    for (let i = 0; i < n; i++) {
      if (band[i] >= k) cover++;
      if (band[i] === k) {
        fin++;
        const p = i * 4;
        r += LINEAR_LUT[img.data[p]];
        g += LINEAR_LUT[img.data[p + 1]];
        b += LINEAR_LUT[img.data[p + 2]];
      }
    }
    const m = Math.max(1, fin);
    washes.push({
      step: k,
      coverage: cover / n,
      finalShare: fin / n,
      color: [linearToSrgb(r / m), linearToSrgb(g / m), linearToSrgb(b / m)],
    });
  }

  const reserves = findReserves(band, w, h, opts);
  const reservedShare = reserves.reduce((s, r) => s + r.area, 0) / n;
  return { reserves, washes, reservedShare };
}

/** Connected shapes (4-neighbourhood) of band 0, the paper left white. */
export function findReserves(band: Uint8Array, w: number, h: number, opts: PlanOptions): Reserve[] {
  const seen = new Uint8Array(w * h);
  const out: Reserve[] = [];
  const stack: number[] = [];
  for (let start = 0; start < band.length; start++) {
    if (band[start] !== 0 || seen[start]) continue;
    const pixels: number[] = [];
    let perimeter = 0;
    let x0 = w;
    let y0 = h;
    let x1 = 0;
    let y1 = 0;
    seen[start] = 1;
    stack.push(start);
    while (stack.length) {
      const i = stack.pop()!;
      pixels.push(i);
      const x = i % w;
      const y = (i - x) / w;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
      for (const j of nb) {
        if (j < 0 || band[j] !== 0) {
          // the image border does not count as an edge the painter must cut
          if (j >= 0) perimeter++;
          continue;
        }
        if (!seen[j]) {
          seen[j] = 1;
          stack.push(j);
        }
      }
    }
    if (pixels.length < opts.minArea) continue;
    const width = perimeter === 0 ? Infinity : (2 * pixels.length) / perimeter;
    out.push({
      pixels,
      area: pixels.length,
      width,
      x0,
      y0,
      x1,
      y1,
      advice: width < opts.maskWidth ? 'mask' : 'paint-around',
    });
  }
  return out.sort((a, b) => b.area - a.area);
}

const MASK_RGB = [235, 196, 64]; // masking fluid is often tinted yellow
const AROUND_RGB = [120, 180, 220];

/**
 * Picture of the painting after `step` washes (0 = only the reserves).
 * Areas not yet reached keep the paper; the wash being laid is tinted.
 */
export function renderStep(study: ValueStudy, plan: LayerPlan, step: number): Uint8ClampedArray {
  const greys = bandLightness(study.bands).map(greyForLightness);
  const paper = greys[0];
  const n = study.band.length;
  const out = new Uint8ClampedArray(n * 4);
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    const b = study.band[i];
    let v = b <= step ? greys[b] : greys[step];
    if (step === 0) v = b === 0 ? paper : greys[Math.min(1, study.bands - 1)];
    out[p] = out[p + 1] = out[p + 2] = v;
    out[p + 3] = 255;
    if (step > 0 && b >= step) {
      // the wash being laid now: warm tint so it stands out
      out[p] = Math.min(255, v * 0.75 + 200 * 0.25);
      out[p + 1] = v * 0.75 + 120 * 0.25;
      out[p + 2] = v * 0.75 + 60 * 0.25;
    }
  }
  if (step === 0) {
    for (const r of plan.reserves) {
      const c = r.advice === 'mask' ? MASK_RGB : AROUND_RGB;
      for (const i of r.pixels) {
        const p = i * 4;
        out[p] = c[0];
        out[p + 1] = c[1];
        out[p + 2] = c[2];
      }
    }
  }
  return out;
}
