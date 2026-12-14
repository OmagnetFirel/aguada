import { describe, expect, it } from 'vitest';
import { greyForLightness, lightnessFromY, lightnessOf, linearToSrgb, srgbToLab, srgbToLinear, yFromLightness } from './color';

describe('sRGB transfer (IEC 61966-2-1)', () => {
  it('maps black and white to 0 and 1', () => {
    expect(srgbToLinear(0)).toBe(0);
    expect(srgbToLinear(255)).toBeCloseTo(1, 10);
  });
  it('round-trips every 8-bit value', () => {
    for (let v = 0; v < 256; v++) expect(linearToSrgb(srgbToLinear(v))).toBe(v);
  });
  it('mid grey 128 is about 21.6% linear light', () => {
    expect(srgbToLinear(128)).toBeCloseTo(0.2158605, 6);
  });
});

describe('CIE 1976 lightness', () => {
  it('white is L* 100 and black is 0', () => {
    expect(lightnessFromY(1)).toBeCloseTo(100, 6);
    expect(lightnessFromY(0)).toBeCloseTo(0, 6);
  });
  it('18% grey is close to L* 50', () => {
    expect(lightnessFromY(0.18)).toBeCloseTo(49.5, 1);
  });
  it('is continuous at the linear segment boundary', () => {
    const e = (6 / 29) ** 3;
    expect(lightnessFromY(e - 1e-9)).toBeCloseTo(lightnessFromY(e + 1e-9), 4);
  });
  it('inverts', () => {
    for (const L of [0, 5, 8, 20, 50, 77, 100]) expect(lightnessFromY(yFromLightness(L))).toBeCloseTo(L, 6);
  });
  it('pure yellow is much lighter than pure blue', () => {
    expect(lightnessOf(255, 255, 0)).toBeGreaterThan(95);
    expect(lightnessOf(0, 0, 255)).toBeLessThan(35);
  });
  it('greyForLightness gives a grey of that lightness', () => {
    const g = greyForLightness(60);
    expect(lightnessOf(g, g, g)).toBeCloseTo(60, 0);
  });
});

describe('CIELAB', () => {
  it('white is neutral', () => {
    const w = srgbToLab(255, 255, 255);
    expect(w.L).toBeCloseTo(100, 2);
    expect(Math.abs(w.a)).toBeLessThan(0.05);
    expect(Math.abs(w.b)).toBeLessThan(0.05);
  });
  it('sRGB red matches published values (L 53.24, a 80.09, b 67.20)', () => {
    const r = srgbToLab(255, 0, 0);
    expect(r.L).toBeCloseTo(53.24, 1);
    expect(r.a).toBeCloseTo(80.09, 0);
    expect(r.b).toBeCloseTo(67.2, 0);
  });
});
