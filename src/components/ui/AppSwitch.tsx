import { Pressable, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

type Props = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label: string;
};

export function AppSwitch({ value, onValueChange, label }: Props) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      style={({ pressed }) => ({
        width: 58,
        height: 34,
        padding: 4,
        borderRadius: theme.radius.pill,
        backgroundColor: value ? theme.colors.accent : theme.colors.surfaceAlt,
        borderWidth: 1,
        borderColor: value ? theme.colors.accent : theme.colors.border,
        justifyContent: 'center',
        opacity: pressed ? 0.82 : 1,
      })}
    >
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: theme.radius.pill,
          alignSelf: value ? 'flex-end' : 'flex-start',
          backgroundColor: value ? theme.colors.primary : theme.colors.surface,
          borderWidth: 1,
          borderColor: value ? theme.colors.primary : theme.colors.border,
          elevation: 2,
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.18,
          shadowRadius: 2,
        }}
      />
    </Pressable>
  );
}
