import { describe, expect, it } from 'vitest';
import { defaultPlanOptions, findReserves, planLayers, renderStep } from './layers';
import { blur, keepWhites, lightnessMap, valueStudy, type Img } from './values';

function img(w: number, h: number, fill: (x: number, y: number) => number): Img {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const v = fill(x, y);
      const p = (y * w + x) * 4;
      data[p] = data[p + 1] = data[p + 2] = v;
      data[p + 3] = 255;
    }
  return { data, width: w, height: h };
}

describe('value study', () => {
  it('puts the lightest pixels in band 0 and darkest in the last band', () => {
    const im = img(30, 1, (x) => Math.round((x / 29) * 255));
    const s = valueStudy(lightnessMap(im), 3);
    expect(s.band[29]).toBe(0);
    expect(s.band[0]).toBe(2);
    expect(s.share.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6);
  });
  it('keepWhites restores a thin highlight that blurring erased', () => {
    const im = img(21, 21, (x, y) => (y === 10 ? 255 : x < 10 ? 30 : 140));
    const raw = lightnessMap(im);
    const s = keepWhites(valueStudy(blur(raw, 21, 21, 3), 3), raw);
    for (let x = 0; x < 21; x++) expect(s.band[10 * 21 + x]).toBe(0);
  });
  it('thresholds descend', () => {
    const im = img(50, 1, (x) => x * 5);
    const s = valueStudy(lightnessMap(im), 5);
    for (let i = 1; i < s.thresholds.length; i++) expect(s.thresholds[i]).toBeLessThan(s.thresholds[i - 1]);
  });
});

describe('layer plan', () => {
  // 40x40 dark field with a big white square and a thin white line
  const W = 40;
  const im = img(W, W, (x, y) => {
    if (x >= 5 && x < 20 && y >= 5 && y < 20) return 255;
    if (y === 30 && x >= 5 && x < 35) return 255;
    return x < 30 ? 40 : 120;
  });
  const study = valueStudy(lightnessMap(im), 3);
  const opts = { ...defaultPlanOptions(W, W), maskWidth: 3, minArea: 2 };
  const plan = planLayers(im, study, opts);

  it('finds both white shapes and advises mask for the thin one', () => {
    expect(plan.reserves).toHaveLength(2);
    const [big, thin] = plan.reserves;
    expect(big.area).toBe(225);
    expect(big.advice).toBe('paint-around');
    expect(thin.area).toBe(30);
    expect(thin.advice).toBe('mask');
  });

  it('washes cover nested, shrinking areas (light to dark)', () => {
    expect(plan.washes).toHaveLength(2);
    expect(plan.washes[0].coverage).toBeGreaterThan(plan.washes[1].coverage);
    const total = plan.reservedShare + plan.washes[0].coverage;
    expect(total).toBeCloseTo(1, 6);
  });

  it('ignores specks below the minimum area', () => {
    const band = new Uint8Array(25).fill(1);
    band[12] = 0;
    expect(findReserves(band, 5, 5, { maskWidth: 3, minArea: 2 })).toHaveLength(0);
  });

  it('renders the final step as the full value study', () => {
    const px = renderStep(study, plan, study.bands - 1);
    expect(px.length).toBe(W * W * 4);
  });
});
