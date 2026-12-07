import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTheme } from '@/theme/ThemeProvider';

type Props = { visible: boolean };

export function OfflineBanner({ visible }: Props) {
  const theme = useTheme();
  if (!visible) return null;

  return (
    <View
      accessible
      accessibilityRole="alert"
      style={{
        backgroundColor: theme.colors.warningSoft,
        borderBottomColor: theme.colors.warning,
        borderBottomWidth: 1,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.sm,
      }}
    >
      <AppText variant="caption" style={{ color: theme.colors.warning, textAlign: 'center' }}>
        You are offline. Showing saved information.
      </AppText>
    </View>
  );
}
