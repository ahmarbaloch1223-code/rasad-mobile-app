import { router, useLocalSearchParams } from 'expo-router';
import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button, Card } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

export default function OrderSuccessScreen() {
  const theme = useTheme();
  const { id, number, total } = useLocalSearchParams<{
    id?: string;
    number?: string;
    total?: string;
  }>();
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        padding: theme.spacing.lg,
        justifyContent: 'center',
      }}
    >
      <Card elevated style={{ alignItems: 'center', padding: theme.spacing.xxxl }}>
        <View
          style={{
            width: 88,
            height: 88,
            borderRadius: theme.radius.pill,
            backgroundColor: theme.colors.accentSoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Check size={42} color={theme.colors.accent} />
        </View>
        <AppText variant="display" align="center" style={{ marginTop: theme.spacing.xl }}>
          Order placed
        </AppText>
        <AppText tone="secondary" align="center" style={{ marginTop: theme.spacing.sm }}>
          {number ? `Order #${number} has been received.` : 'Your order has been received.'}
        </AppText>
        {total ? (
          <AppText variant="numeric" style={{ marginTop: theme.spacing.md }}>
            Total: Rs. {Number(total).toLocaleString()}
          </AppText>
        ) : null}
        <Button
          fullWidth
          style={{ marginTop: theme.spacing.xxl }}
          onPress={() =>
            id ? router.replace(`/order/${id}`) : router.replace('/(tabs)/orders')
          }
        >
          Track order
        </Button>
      </Card>
    </SafeAreaView>
  );
}
