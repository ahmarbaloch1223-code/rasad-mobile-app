import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/theme/ThemeProvider';

type Props = { title?: string; message: string; onRetry: () => void };

export function ErrorState({ title = 'Something went wrong', message, onRetry }: Props) {
  const theme = useTheme();
  return (
    <View accessibilityRole="alert" style={{ alignItems: 'center', padding: theme.spacing.xxxl }}>
      <AppText variant="heading" align="center">
        {title}
      </AppText>
      <AppText tone="secondary" align="center" style={{ marginVertical: theme.spacing.md }}>
        {message}
      </AppText>
      <Button variant="secondary" onPress={onRetry}>
        Try again
      </Button>
    </View>
  );
}
