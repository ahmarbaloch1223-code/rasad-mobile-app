import type { ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';

import { useResponsive } from '@/hooks/useResponsive';
import { useTheme } from '@/theme/ThemeProvider';

type Props = {
  children: ReactNode;
  style?: ViewStyle;
};

export function ResponsiveGrid({ children, style }: Props) {
  const { columns, isLandscape, width } = useResponsive();
  const theme = useTheme();
  const availableWidth = width - theme.spacing.lg * 2;
  const itemWidth =
    (availableWidth - theme.spacing.md * (columns - 1)) / columns;

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          flexWrap: 'wrap',
          columnGap: theme.spacing.md,
          rowGap: theme.spacing.lg,
        },
        isLandscape && { alignItems: 'stretch' },
        style,
      ]}
    >
      {Array.isArray(children)
        ? children.map((child, index) => (
            <View
              key={index}
              style={{
                width: itemWidth,
                minWidth: 0,
              }}
            >
              {child}
            </View>
          ))
        : children}
    </View>
  );
}
