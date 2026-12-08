import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { StitchArt } from './StitchArt';
import { bowStitches, dividerStitches } from '@/stitch/geometry';

describe('StitchArt', () => {
  test('satu path per jahitan', () => {
    const { container } = render(<StitchArt kind="bow" width={70} grid={9} />);
    const { outline, knot } = bowStitches(9);
    expect(container.querySelectorAll('path')).toHaveLength(new Set([...outline, ...knot].map(String)).size);
  });
  test('divider dan animasi', () => {
    const { container } = render(<StitchArt kind="divider" width={200} animate />);
    const { scroll, star } = dividerStitches(4.6);
    expect(container.querySelectorAll('path')).toHaveLength(new Set([...scroll, ...star].map(String)).size);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).not.toHaveAttribute('role');
    expect(svg).not.toHaveAttribute('aria-label');
    expect((container.querySelectorAll('path')[1] as SVGPathElement).style.animationDelay).toBe('5ms');
  });
});
