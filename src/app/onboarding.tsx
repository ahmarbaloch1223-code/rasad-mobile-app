import { router } from 'expo-router';
import { Image, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

export default function OnboardingScreen() {
  const theme = useTheme();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: theme.colors.background, padding: theme.spacing.lg }}
    >
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View
          style={{
            height: 310,
            borderRadius: theme.radius.xl,
            overflow: 'hidden',
            backgroundColor: theme.colors.primary,
          }}
        >
          <Image
            source={require('../../assets/onboarding.jpg')}
            accessibilityLabel="Fresh produce display in a grocery store"
            resizeMode="cover"
            style={{ width: '100%', height: '100%' }}
          />
        </View>
        <AppText variant="display" align="center" style={{ marginTop: theme.spacing.xxxl }}>
          Your shop’s restock, simplified
        </AppText>
        <AppText tone="secondary" align="center" style={{ marginTop: theme.spacing.md }}>
          Wholesale prices, faster repeat orders, and delivery planned around your store.
        </AppText>
      </View>
      <Button fullWidth size="lg" onPress={() => router.push('/auth/phone')}>
        Get started
      </Button>
    </SafeAreaView>
  );
}
