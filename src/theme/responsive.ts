import { breakpoints } from './tokens';

export type LayoutMode = 'compact' | 'regular' | 'tablet' | 'wide';

export function getLayoutMode(width: number): LayoutMode {
  if (width >= breakpoints.wide) return 'wide';
  if (width >= breakpoints.tablet) return 'tablet';
  if (width >= breakpoints.regular) return 'regular';
  return 'compact';
}

export function getGridColumns(width: number): number {
  const mode = getLayoutMode(width);
  if (mode === 'wide') return 5;
  if (mode === 'tablet') return 4;
  if (mode === 'regular') return 3;
  return 2;
}

export function fluidSize(value: number, width: number, baseWidth = 390): number {
  const scale = Math.min(Math.max(width / baseWidth, 0.92), 1.12);
  return Math.round(value * scale);
}
