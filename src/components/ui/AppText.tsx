import type { PropsWithChildren } from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';

import { useTheme } from '@theme/ThemeProvider';

type Variant =
  | 'displayLarge'
  | 'display'
  | 'title'
  | 'heading'
  | 'body'
  | 'bodyMedium'
  | 'label'
  | 'caption'
  | 'numeric';
type Props = PropsWithChildren<
  TextProps & {
    variant?: Variant;
    tone?: 'primary' | 'secondary' | 'danger' | 'accent';
    align?: TextStyle['textAlign'];
  }
>;

export function AppText({ children, variant = 'body', tone, align, style, ...props }: Props) {
  const theme = useTheme();
  const color =
    tone === 'secondary'
      ? theme.colors.textSecondary
      : tone === 'danger'
        ? theme.colors.danger
        : tone === 'accent'
          ? theme.colors.accent
          : theme.colors.text;
  return (
    <Text
      allowFontScaling
      maxFontSizeMultiplier={1.35}
      {...props}
      style={[theme.typography[variant], { color, textAlign: align }, style]}
    >
      {children}
    </Text>
  );
}
