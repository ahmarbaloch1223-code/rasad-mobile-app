import type { ReactNode } from 'react';
import { Pressable, type PressableProps } from 'react-native';

import { useTheme } from '@theme/ThemeProvider';

type Props = PressableProps & { icon: ReactNode; label: string; tone?: 'surface' | 'transparent' };
export function IconButton({ icon, label, tone = 'surface', style, ...props }: Props) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      {...props}
      style={(state) => [
        {
          width: 44,
          height: 44,
          borderRadius: theme.radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: tone === 'surface' ? theme.colors.surface : 'transparent',
          opacity: state.pressed ? 0.7 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {icon}
    </Pressable>
  );
}
