export type Pt = [number, number];

export function snapUnique(points: Pt[], grid: number): Pt[] {
  const seen = new Set<string>();
  const out: Pt[] = [];
  for (const [x, y] of points) {
    const p: Pt = [Math.round(x / grid) * grid + 0, Math.round(y / grid) * grid + 0];
    const k = `${p[0]},${p[1]}`;
    if (!seen.has(k)) {
      seen.add(k);
      out.push(p);
    }
  }
  return out;
}

export function sampleCubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, step: number): Pt[] {
  const at = (t: number): Pt => {
    const u = 1 - t;
    const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  };
  const N = 400;
  const out: Pt[] = [at(0)];
  let prev = out[0];
  let acc = 0;
  for (let i = 1; i <= N; i++) {
    const q = at(i / N);
    acc += Math.hypot(q[0] - prev[0], q[1] - prev[1]);
    prev = q;
    if (acc >= step) {
      out.push(q);
      acc = 0;
    }
  }
  const last = at(1);
  if (acc > 0) out.push(last);
  return out;
}

export function spiral(
  c: Pt, rMax: number, turns: number, endAngle: number, dir: 1 | -1, steps = 200,
): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const th = endAngle - dir * (1 - t) * turns * 2 * Math.PI;
    const r = rMax * (0.18 + 0.82 * t);
    pts.push([c[0] + r * Math.cos(th), c[1] + r * Math.sin(th)]);
  }
  return pts;
}

export function scrollPoints(
  a: Pt, rA: number, eA: number, dA: 1 | -1,
  b: Pt, rB: number, eB: number, dB: 1 | -1,
  handle: number,
): Pt[] {
  const sa = spiral(a, rA, 1.7, eA, dA);
  const sb = spiral(b, rB, 1.7, eB, dB).reverse();
  const pa = sa[sa.length - 1], pb = sb[0];
  const c1: Pt = [pa[0] + dA * -Math.sin(eA) * handle, pa[1] + dA * Math.cos(eA) * handle];
  const c2: Pt = [pb[0] + dB * -Math.sin(eB) * handle, pb[1] + dB * Math.cos(eB) * handle];
  return [...sa, ...sampleCubic(pa, c1, c2, pb, 1.5), ...sb];
}

export function fillPolygon(poly: Pt[], grid: number): Pt[] {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  const kx0 = Math.ceil(Math.min(...xs) / grid), kx1 = Math.floor(Math.max(...xs) / grid);
  const ky0 = Math.ceil(Math.min(...ys) / grid), ky1 = Math.floor(Math.max(...ys) / grid);
  const inside = (x: number, y: number) => {
    let n = 0;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (yi > y !== yj > y) {
        const xint = xi + ((y - yi) * (xj - xi)) / (yj - yi);
        if (xint <= x) n++;
      }
    }
    return n % 2 === 1;
  };
  const out: Pt[] = [];
  for (let ky = ky0; ky <= ky1; ky++)
    for (let kx = kx0; kx <= kx1; kx++) {
      const x = kx * grid + 0, y = ky * grid + 0;
      if (inside(x, y)) out.push([x, y]);
    }
  return out;
}

export function sparkle(c: Pt, arm: number, grid: number): Pt[] {
  const cx = Math.round(c[0] / grid) * grid, cy = Math.round(c[1] / grid) * grid;
  const pts: Pt[] = [[cx, cy]];
  for (let i = 1; i <= arm; i++) {
    pts.push([cx, cy - i * grid], [cx, cy + i * grid], [cx - i * grid, cy], [cx + i * grid, cy]);
  }
  pts.push([cx - grid, cy - grid], [cx + grid, cy - grid], [cx - grid, cy + grid], [cx + grid, cy + grid]);
  return pts;
}

export { bowStitches, dividerStitches } from './shapes';
