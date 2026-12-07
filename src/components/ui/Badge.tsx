import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { AppText } from './AppText';

import { useTheme } from '@theme/ThemeProvider';

type Props = PropsWithChildren<{ tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' }>;

export function Badge({ children, tone = 'neutral' }: Props) {
  const theme = useTheme();
  const tones = {
    neutral: [theme.colors.surfaceAlt, theme.colors.text],
    success: [theme.colors.accentSoft, theme.colors.accent],
    warning: [theme.colors.warningSoft, theme.colors.warning],
    danger: [theme.colors.dangerSoft, theme.colors.danger],
    info: [theme.colors.infoSoft, theme.colors.info],
  } as const;
  const [background, color] = tones[tone];
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        minHeight: 28,
        justifyContent: 'center',
        paddingHorizontal: theme.spacing.sm,
        borderRadius: theme.radius.pill,
        backgroundColor: background,
      }}
    >
      <AppText variant="label" style={{ color }}>
        {children}
      </AppText>
    </View>
  );
}
