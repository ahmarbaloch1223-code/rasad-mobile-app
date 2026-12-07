import { Redirect, router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { AppText, Button } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

export default function IndexScreen() {
  const auth = useAuth();
  const theme = useTheme();
  if (!auth.isReady) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.spacing.md,
          backgroundColor: theme.colors.background,
        }}
      >
        <ActivityIndicator color={theme.colors.accent} />
        <AppText tone="secondary">Loading your account…</AppText>
      </View>
    );
  }
  if (auth.error) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: theme.spacing.xl,
          backgroundColor: theme.colors.background,
        }}
      >
        <AppText align="center">{auth.error}</AppText>
        <Button
          fullWidth
          style={{ marginTop: theme.spacing.lg }}
          onPress={() => router.replace('/auth/phone')}
        >
          Go to sign in
        </Button>
      </View>
    );
  }
  if (!auth.isAuthenticated) return <Redirect href="/onboarding" />;
  return <Redirect href={auth.isProfileComplete ? '/(tabs)' : '/auth/register'} />;
}
