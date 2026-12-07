import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { useAuth } from '@/auth/AuthProvider';
import { AppText, Button, Input } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

const schema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  businessName: z.string().trim().min(2, 'Enter your shop or business name'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().regex(/^3\d{9}$/, 'Enter the 10 digits after +92'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});
type FormValues = z.infer<typeof schema>;

export default function SignupScreen() {
  const theme = useTheme();
  const auth = useAuth();
  const [submitError, setSubmitError] = useState('');
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      businessName: '',
      email: '',
      phone: '',
      password: '',
    },
  });

  const submit = async (data: FormValues) => {
    setSubmitError('');
    try {
      await auth.register({
        ...data,
        email: data.email.trim().toLowerCase(),
        phone: `+92${data.phone}`,
      });
      router.replace('/(tabs)');
    } catch (cause: unknown) {
      setSubmitError(
        cause instanceof Error ? cause.message : 'Could not create your account. Try again.',
      );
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
          <View style={{ marginTop: theme.spacing.xxxl }}>
            <AppText variant="display">Create your account</AppText>
            <AppText tone="secondary" style={{ marginTop: theme.spacing.sm }}>
              Enter your details to sign up. No verification code is required.
            </AppText>
          </View>

          <View style={{ gap: theme.spacing.lg, marginTop: theme.spacing.xxl }}>
            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                <Input
                  label="Full name"
                  placeholder="Ahmed Khan"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="words"
                  autoComplete="name"
                  error={error?.message ?? ''}
                />
              )}
            />
            <Controller
              control={control}
              name="businessName"
              render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                <Input
                  label="Shop or business name"
                  placeholder="Ahmed Kiryana"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="words"
                  error={error?.message ?? ''}
                />
              )}
            />
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                <Input
                  label="Email address"
                  placeholder="you@example.com"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  error={error?.message ?? ''}
                />
              )}
            />
            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                <Input
                  label="Mobile number"
                  placeholder="3001234567"
                  value={value}
                  onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, 10))}
                  onBlur={onBlur}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  maxLength={10}
                  leading={<AppText variant="label">+92</AppText>}
                  helper={error ? '' : 'Enter the 10 digits after +92.'}
                  error={error?.message ?? ''}
                />
              )}
            />
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                <Input
                  label="Password"
                  placeholder="At least 8 characters"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="new-password"
                  error={error?.message ?? ''}
                />
              )}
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

          <View style={{ marginTop: theme.spacing.xxl, gap: theme.spacing.sm }}>
            <Button
              fullWidth
              size="lg"
              loading={isSubmitting}
              onPress={() => void handleSubmit(submit)()}
            >
              Sign up
            </Button>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace('/auth/phone')}
              style={{ alignItems: 'center', paddingVertical: theme.spacing.md }}
            >
              <AppText tone="secondary">Already have an account? Log in</AppText>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
