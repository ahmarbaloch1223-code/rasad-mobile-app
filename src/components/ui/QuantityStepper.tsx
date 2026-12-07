import { Minus, Plus } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { AppText } from './AppText';

import { useTheme } from '@theme/ThemeProvider';

type Props = { value: number; onChange: (value: number) => void; min?: number; max?: number };
export function QuantityStepper({ value, onChange, min = 1, max = 99 }: Props) {
  const theme = useTheme();
  const buttonStyle = {
    width: 44,
    height: 44,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.radius.md,
        overflow: 'hidden',
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        disabled={value <= min}
        onPress={() => onChange(Math.max(min, value - 1))}
        style={buttonStyle}
      >
        <Minus size={18} color={theme.colors.text} />
      </Pressable>
      <View
        style={{
          minWidth: 44,
          height: 44,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.colors.surfaceAlt,
        }}
      >
        <AppText variant="numeric">{value}</AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        disabled={value >= max}
        onPress={() => onChange(Math.min(max, value + 1))}
        style={buttonStyle}
      >
        <Plus size={18} color={theme.colors.text} />
      </Pressable>
    </View>
  );
}
