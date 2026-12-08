import { bowStitches, dividerStitches } from '@/stitch/geometry';
import type { Pt } from '@/stitch/geometry';

const LIGHT = '#F7C3D3';
const DARK = '#EE8DB0';

type Props = {
  kind: 'bow' | 'divider';
  width: number;
  grid?: number;
  animate?: boolean;
  className?: string;
};

export function StitchArt({ kind, width, grid = 4.6, animate = false, className }: Props) {
  const groups: { color: string; pts: Pt[] }[] =
    kind === 'bow'
      ? (({ outline, knot }) => [
          { color: DARK, pts: outline },
          { color: DARK, pts: knot },
        ])(bowStitches(grid))
      : (({ scroll, star }) => [
          { color: LIGHT, pts: scroll },
          { color: DARK, pts: star },
        ])(dividerStitches(grid));
  const [vx, vy, vw, vh] = kind === 'bow' ? [680, 330, 230, 180] : [360, 20, 180, 80];
  const s = 0.32 * grid;
  const seen = new Set<string>();
  const items: { key: string; color: string; d: string }[] = [];
  for (const g of groups) {
    for (const [x, y] of g.pts) {
      const key = `${x},${y}`;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({
        key,
        color: g.color,
        d: `M${x - s} ${y - s}L${x + s} ${y + s}M${x + s} ${y - s}L${x - s} ${y + s}`,
      });
    }
  }
  return (
    <svg
      viewBox={`${vx} ${vy} ${vw} ${vh}`}
      width={width}
      height={(width * vh) / vw}
      role="img"
      aria-label="ornamen jahitan silang"
      className={className}
    >
      {items.map((it, i) => (
        <path
          key={it.key}
          d={it.d}
          stroke={it.color}
          strokeWidth={0.22 * grid}
          strokeLinecap="round"
          fill="none"
          className={animate ? 'stitch-in' : undefined}
          style={animate ? { animationDelay: `${i * 5}ms` } : undefined}
        />
      ))}
    </svg>
  );
}
