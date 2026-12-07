import { useWindowDimensions } from 'react-native';

export type ResponsiveInfo = {
  width: number;
  height: number;
  isLandscape: boolean;
  isCompact: boolean;
  isTablet: boolean;
  isWide: boolean;
  columns: number;
  scale: (value: number) => number;
};

export function useResponsive(): ResponsiveInfo {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const isCompact = width < 360;
  const isTablet = width >= 768;
  const isWide = width >= 1024;
  const columns = isWide ? 5 : isTablet ? 4 : width >= 600 ? 3 : isCompact ? 2 : 2;
  const scale = (value: number) => Math.round(value * Math.min(Math.max(width / 390, 0.92), 1.12));
  return { width, height, isLandscape, isCompact, isTablet, isWide, columns, scale };
}
