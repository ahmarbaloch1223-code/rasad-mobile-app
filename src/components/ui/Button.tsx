import * as Haptics from 'expo-haptics';
import type { PropsWithChildren } from 'react';
import {
  ActivityIndicator,
  Pressable,
  View,
  type PressableProps,
  type ViewStyle,
} from 'react-native';

import { AppText } from './AppText';

import { useTheme } from '@theme/ThemeProvider';


type Props = PropsWithChildren<
  PressableProps & {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    loading?: boolean;
    fullWidth?: boolean;
  }
>;

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading,
  fullWidth,
  disabled,
  style,
  onPress,
  ...props
}: Props) {
  const theme = useTheme();
  const height = size === 'sm' ? 44 : size === 'lg' ? 56 : 48;
  const background =
    variant === 'primary'
      ? theme.colors.primary
      : variant === 'danger'
        ? theme.colors.danger
        : variant === 'secondary'
          ? theme.colors.surfaceAlt
          : 'transparent';
  const contentColor =
    variant === 'primary'
      ? theme.colors.primaryText
      : variant === 'danger'
        ? '#FFFFFF'
        : theme.colors.text;
  const handlePress: NonNullable<PressableProps['onPress']> = (event) => {
    void Haptics.selectionAsync();
    onPress?.(event);
  };
  const pressedStyle = ({ pressed }: { pressed: boolean }): ViewStyle => ({
    opacity: pressed ? 0.78 : disabled ? 0.45 : 1,
    transform: [{ scale: pressed ? 0.985 : 1 }],
  });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled || loading), busy: Boolean(loading) }}
      disabled={disabled || loading}
      onPress={handlePress}
      {...props}
      style={(state) => [
        pressedStyle(state),
        fullWidth && { alignSelf: 'stretch' },
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      <View
        style={{
          minHeight: height,
          paddingHorizontal: theme.spacing.xl,
          borderRadius: variant === 'ghost' ? theme.radius.sm : theme.radius.md,
          backgroundColor: background,
          borderWidth: variant === 'secondary' ? 1 : 0,
          borderColor: theme.colors.border,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: theme.spacing.sm,
        }}
      >
        {loading ? <ActivityIndicator color={contentColor} /> : null}
        <AppText variant="label" style={{ color: contentColor }}>
          {children}
        </AppText>
      </View>
    </Pressable>
  );
}
