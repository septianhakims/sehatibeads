import { fillPolygon, sampleCubic, scrollPoints, snapUnique, sparkle, type Pt } from './geometry';

type Cubic = [Pt, Pt, Pt, Pt];

const mirror = (c: Cubic): Cubic =>
  c.map(([x, y]) => [2 * 786 - x, y] as Pt) as Cubic;

const LEFT_LOOP: Cubic[] = [
  [[772, 392], [730, 330], [670, 350], [700, 400]],
  [[700, 400], [715, 425], [750, 415], [772, 404]],
];
const TAILS: Cubic[] = [
  [[778, 410], [760, 440], [735, 470], [700, 488]],
  [[790, 412], [776, 446], [752, 478], [718, 498]],
  [[796, 410], [812, 440], [836, 468], [872, 486]],
  [[784, 412], [800, 446], [822, 478], [856, 498]],
];
const KNOT: Pt[] = [[770, 388], [786, 381], [802, 388], [802, 414], [786, 420], [770, 414]];

export function bowStitches(grid: number): { outline: Pt[]; knot: Pt[] } {
  const curves = [...LEFT_LOOP, ...LEFT_LOOP.map(mirror), ...TAILS];
  const raw = curves.flatMap((c) => sampleCubic(c[0], c[1], c[2], c[3], grid / 3));
  const knot = fillPolygon(KNOT, grid);
  const inKnot = new Set(knot.map(String));
  const outline = snapUnique(raw, grid).filter((p) => !inKnot.has(String(p)));
  return { outline, knot };
}

export function dividerStitches(grid: number): { scroll: Pt[]; star: Pt[] } {
  const scroll = snapUnique(scrollPoints([396, 58], 20, 0, 1, [504, 58], 20, Math.PI, 1, 55), grid);
  return { scroll, star: sparkle([450, 46], 2, grid) };
}
