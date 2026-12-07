import type { PropsWithChildren } from 'react';
import { Pressable, View, type ViewProps, type ViewStyle } from 'react-native';

import { shadows } from '@theme/shadows';
import { useTheme } from '@theme/ThemeProvider';

type Props = PropsWithChildren<
  ViewProps & { elevated?: boolean; ruled?: boolean; onPress?: () => void }
>;

export function Card({ children, elevated, ruled, onPress, style, ...props }: Props) {
  const theme = useTheme();
  const cardStyle: ViewStyle = {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: ruled ? 1 : 0,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    ...(elevated ? shadows.card : {}),
  };
  if (onPress)
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed && { opacity: 0.82 }, style]}
        {...props}
      >
        {children}
      </Pressable>
    );
  return (
    <View {...props} style={[cardStyle, style]}>
      {children}
    </View>
  );
}
