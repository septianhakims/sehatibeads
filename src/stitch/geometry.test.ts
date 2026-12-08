import { describe, expect, test } from 'vitest';
import { bowStitches, dividerStitches, fillPolygon, sampleCubic, snapUnique, sparkle } from './geometry';

describe('geometry', () => {
  test('snapUnique membulatkan dan membuang duplikat', () => {
    expect(snapUnique([[1,1],[2,2],[6,1]], 5)).toEqual([[0,0],[5,0]]);
  });
  test('sampleCubic garis lurus', () => {
    const p = sampleCubic([0,0],[10,0],[20,0],[30,0], 10);
    expect(p[0]).toEqual([0,0]); expect(p.at(-1)![0]).toBeCloseTo(30);
  });
  test('fillPolygon persegi', () => {
    expect(fillPolygon([[0,0],[10,0],[10,10],[0,10]], 5)).toEqual([[0,0],[5,0],[0,5],[5,5]]);
  });
  test('sparkle lengan 1', () => {
    expect(sparkle([0,0], 1, 5)).toHaveLength(9);
  });
  test('bowStitches deterministik dan tidak kosong', () => {
    const a = bowStitches(9), b = bowStitches(9);
    expect(a.outline.length).toBeGreaterThan(40); expect(a.knot.length).toBeGreaterThan(3); expect(a).toEqual(b);
    const knot = new Set(a.knot.map(String));
    expect(a.outline.some((p) => knot.has(String(p)))).toBe(false);
  });
  test('dividerStitches punya sulur dan bintang', () => {
    const d = dividerStitches(4.6);
    expect(d.scroll.length).toBeGreaterThan(20); expect(d.star.length).toBe(13);
  });
  test('bow grid 4.6: outline tidak menimpa simpul', () => {
    const { outline, knot } = bowStitches(4.6);
    const keys = new Set(knot.map(String));
    expect(outline.filter((p) => keys.has(String(p)))).toEqual([]);
  });
  test('fillPolygon grid 4.6 sama dengan bentuk snap', () => {
    const pts = fillPolygon([[770,388],[786,381],[802,388],[802,414],[786,420],[770,414]], 4.6);
    expect(pts.length).toBeGreaterThan(3);
    for (const p of pts) {
      expect(p[0]).toBe(Math.round(p[0] / 4.6) * 4.6);
      expect(p[1]).toBe(Math.round(p[1] / 4.6) * 4.6);
    }
  });
});
