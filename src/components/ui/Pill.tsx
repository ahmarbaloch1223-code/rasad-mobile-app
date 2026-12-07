import type { PropsWithChildren } from 'react';
import { Pressable } from 'react-native';

import { AppText } from './AppText';

import { useTheme } from '@theme/ThemeProvider';

type Props = PropsWithChildren<{
  label: string;
  selected?: boolean;
  onPress: () => void;
  accessibilityRole?: 'button' | 'checkbox';
  accessibilityState?: { checked?: boolean; selected?: boolean };
}>;

export function Pill({
  label,
  selected = false,
  onPress,
  accessibilityRole = 'button',
  accessibilityState,
}: Props) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityLabel={label}
      accessibilityState={
        accessibilityState ??
        (accessibilityRole === 'checkbox'
          ? { checked: selected }
          : { selected })
      }
      onPress={onPress}
      style={({ pressed }) => ({
        height: 44,
        paddingHorizontal: theme.spacing.lg,
        borderRadius: theme.radius.pill,
        backgroundColor: selected ? theme.colors.accentSoft : theme.colors.surfaceAlt,
        borderWidth: 1,
        borderColor: selected ? theme.colors.accent : theme.colors.border,
        justifyContent: 'center',
        alignItems: 'center',
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <AppText variant="caption">{label}</AppText>
    </Pressable>
  );
}
