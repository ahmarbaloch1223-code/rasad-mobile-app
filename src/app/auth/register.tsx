import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { useAuth } from '@/auth/AuthProvider';
import { AppText, Button, Input } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

const schema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  businessName: z.string().trim().min(2, 'Enter your shop or business name'),
});
type FormValues = z.infer<typeof schema>;

export default function RegisterScreen() {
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
      fullName: auth.profile?.fullName ?? '',
      businessName: auth.profile?.businessName ?? '',
    },
  });

  const submit = async (profile: FormValues) => {
    setSubmitError('');
    try {
      await auth.completeProfile(profile);
      router.replace('/(tabs)');
    } catch (cause: unknown) {
      setSubmitError(
        cause instanceof Error ? cause.message : 'Could not save your profile. Try again.',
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
            <AppText variant="display">Set up your profile</AppText>
            <AppText tone="secondary" style={{ marginTop: theme.spacing.sm }}>
              Add your name and shop so we can personalize your ordering experience.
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
              <AppText variant="caption" tone="danger">{submitError}</AppText>
            </View>
          ) : null}

          <Button
            fullWidth
            size="lg"
            loading={isSubmitting}
            style={{ marginTop: 'auto', paddingTop: theme.spacing.xxxl }}
            onPress={() => void handleSubmit(submit)()}
          >
            Save and continue
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
