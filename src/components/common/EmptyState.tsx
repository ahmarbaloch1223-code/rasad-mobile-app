import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/theme/ThemeProvider';

type Props = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, description, actionLabel, onAction }: Props) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="summary"
      style={{ alignItems: 'center', justifyContent: 'center', padding: theme.spacing.xxxl }}
    >
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: theme.radius.xl,
          backgroundColor: theme.colors.surfaceAlt,
          borderCurve: 'continuous',
        }}
      />
      <AppText variant="heading" align="center" style={{ marginTop: theme.spacing.lg }}>
        {title}
      </AppText>
      <AppText tone="secondary" align="center" style={{ marginTop: theme.spacing.sm }}>
        {description}
      </AppText>
      {actionLabel && onAction ? (
        <Button variant="secondary" style={{ marginTop: theme.spacing.xl }} onPress={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}
