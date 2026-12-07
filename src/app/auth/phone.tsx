import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthProvider';
import { AppText, Button, Input } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

export default function PhoneAuthScreen() {
  const theme = useTheme();
  const auth = useAuth();
  const { registered } = useLocalSearchParams<{ registered?: string }>();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const login = async () => {
    if (!identifier.trim() || password.length < 8) {
      setSubmitError('Enter your email or mobile number and password.');
      return;
    }
    setSubmitError('');
    setIsSubmitting(true);
    try {
      await auth.login(identifier.trim(), password);
      router.replace('/(tabs)');
    } catch (cause: unknown) {
      setSubmitError(cause instanceof Error ? cause.message : 'Could not log in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: theme.colors.background }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: theme.spacing.xl,
            paddingBottom: theme.spacing.lg,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              height: 44,
              marginTop: theme.spacing.sm,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => router.back()}
              hitSlop={8}
              style={{
                width: 44,
                height: 44,
                borderRadius: theme.radius.pill,
                borderWidth: 1,
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ArrowLeft size={20} color={theme.colors.text} />
            </Pressable>
          </View>

          <View style={{ marginTop: theme.spacing.xxxl }}>
            <AppText variant="display">Welcome back</AppText>
            <AppText tone="secondary" style={{ marginTop: theme.spacing.sm }}>
              Log in with your email or mobile number and password.
            </AppText>
          </View>

          {registered === '1' ? (
            <View
              style={{
                marginTop: theme.spacing.xl,
                borderRadius: theme.radius.md,
                backgroundColor: theme.colors.surfaceAlt,
                padding: theme.spacing.md,
              }}
            >
              <AppText variant="caption">Account created. You can log in now.</AppText>
            </View>
          ) : null}

          <View style={{ gap: theme.spacing.lg, marginTop: theme.spacing.xxxl }}>
            <Input
              label="Email or mobile number"
              placeholder="you@example.com or 03001234567"
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              accessibilityLabel="Email or mobile number"
            />
            <Input
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              accessibilityLabel="Password"
            />
          </View>

          {submitError ? (
            <View
              accessibilityRole="alert"
              style={{
                marginTop: theme.spacing.lg,
                borderRadius: theme.radius.md,
                backgroundColor: theme.colors.dangerSoft,
                padding: theme.spacing.md,
              }}
            >
              <AppText variant="caption" tone="danger">
                {submitError}
              </AppText>
            </View>
          ) : null}

          <View
            style={{ marginTop: 'auto', paddingTop: theme.spacing.xxxl, gap: theme.spacing.sm }}
          >
            <Button fullWidth size="lg" loading={isSubmitting} onPress={() => void login()}>
              Log in
            </Button>
            <Button fullWidth variant="ghost" onPress={() => router.push('/auth/signup')}>
              Create a new account
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
