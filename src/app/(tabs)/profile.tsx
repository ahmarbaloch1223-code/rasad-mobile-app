import { router } from 'expo-router';
import {
  Bell,
  ChevronRight,
  Languages,
  LogOut,
  MapPin,
  Moon,
  ShieldCheck,
} from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthProvider';
import { OfflineBanner } from '@/components/common';
import { AppSwitch, AppText, Card } from '@/components/ui';
import { useAddresses } from '@/hooks/useOrders';
import { useTheme } from '@/theme/ThemeProvider';

export default function ProfileScreen() {
  const theme = useTheme();
  const auth = useAuth();
  const addresses = useAddresses();
  const [notifications, setNotifications] = useState(true);
  const [logoutError, setLogoutError] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dark = theme.isDark;
  const profile = auth.profile;
  const initials = profile?.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
  const logout = async () => {
    setIsLoggingOut(true);
    setLogoutError('');
    try {
      await auth.logout();
      router.replace('/auth/phone');
    } catch (cause: unknown) {
      setLogoutError(
        cause instanceof Error ? cause.message : 'Could not log out. Please try again.',
      );
    } finally {
      setIsLoggingOut(false);
    }
  };
  const confirmLogout = () => {
    Alert.alert('Log out?', 'Are you sure you want to log out of your account?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => void logout() },
    ]);
  };
  const rows = [
    {
      icon: <MapPin size={20} color={theme.colors.text} />,
      title: 'Saved addresses',
      detail: addresses.isLoading
        ? 'Loading'
        : addresses.isError
          ? 'Unable to load'
          : `${addresses.data?.length ?? 0} ${addresses.data?.length === 1 ? 'address' : 'addresses'}`,
    },
    {
      icon: <Languages size={20} color={theme.colors.text} />,
      title: 'Language',
      detail: 'English',
    },
    {
      icon: <ShieldCheck size={20} color={theme.colors.text} />,
      title: 'Help & support',
      detail: 'Get assistance',
    },
  ];
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <OfflineBanner visible={false} />
      <ScrollView
        contentContainerStyle={{ padding: theme.spacing.lg, paddingBottom: 112 }}
      >
        <AppText variant="title">Profile</AppText>
        <Card
          elevated
          style={{
            marginTop: theme.spacing.lg,
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.lg,
          }}
        >
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: theme.radius.pill,
              backgroundColor: theme.colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppText variant="title">{initials || 'RS'}</AppText>
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="heading">{profile?.fullName ?? 'Your profile'}</AppText>
            <AppText variant="caption" tone="secondary" numberOfLines={1}>
              {profile?.businessName ?? 'Shop or business'}
            </AppText>
            {profile?.email ? (
              <AppText variant="caption" tone="secondary" numberOfLines={1}>
                {profile.email}
              </AppText>
            ) : null}
          </View>
        </Card>
        {profile?.address ? (
          <Card ruled style={{ marginTop: theme.spacing.md }}>
            <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
              <MapPin size={18} color={theme.colors.accent} />
              <View style={{ flex: 1 }}>
                <AppText variant="caption" tone="secondary">Delivery address</AppText>
                <AppText variant="label">{profile.address}</AppText>
              </View>
            </View>
            <AppText variant="caption" tone="secondary" style={{ marginTop: theme.spacing.md }}>
              +92 {profile.phone}
            </AppText>
          </Card>
        ) : null}
        <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.xl }}>
          {rows.map((row) => (
            <Pressable
              key={row.title}
              accessibilityRole="button"
              onPress={() => {
                if (row.title === 'Help & support') router.push('/support');
                if (row.title === 'Saved addresses') router.push('/addresses');
              }}
              style={{
                height: 68,
                borderRadius: theme.radius.lg,
                borderWidth: 1,
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surface,
                paddingHorizontal: theme.spacing.lg,
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.md,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: theme.radius.pill,
                  backgroundColor: theme.colors.surfaceAlt,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {row.icon}
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="label">{row.title}</AppText>
                <AppText variant="caption" tone="secondary">
                  {row.detail}
                </AppText>
              </View>
              <ChevronRight size={18} color={theme.colors.textSecondary} />
            </Pressable>
          ))}
        </View>
        <Card ruled style={{ marginTop: theme.spacing.xl, gap: theme.spacing.lg }}>
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
              <Moon size={20} color={theme.colors.text} />
              <AppText variant="label">Dark theme</AppText>
            </View>
            <AppSwitch
              label="Dark theme"
              value={dark}
              onValueChange={(value) => theme.setMode(value ? 'dark' : 'light')}
            />
          </View>
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
              <Bell size={20} color={theme.colors.text} />
              <AppText variant="label">Notifications</AppText>
            </View>
            <AppSwitch
              label="Notifications"
              value={notifications}
              onValueChange={setNotifications}
            />
          </View>
        </Card>
        {logoutError ? (
          <AppText tone="danger" style={{ marginTop: theme.spacing.md }}>
            {logoutError}
          </AppText>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isLoggingOut, busy: isLoggingOut }}
          disabled={isLoggingOut}
          onPress={confirmLogout}
          style={{
            height: 56,
            marginTop: theme.spacing.lg,
            borderRadius: theme.radius.md,
            borderWidth: 1,
            borderColor: theme.colors.danger,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: theme.spacing.sm,
          }}
        >
          {isLoggingOut ? (
            <ActivityIndicator size="small" color={theme.colors.danger} />
          ) : (
            <LogOut size={18} color={theme.colors.danger} />
          )}
          <AppText variant="label" tone="danger">
            {isLoggingOut ? 'Logging out…' : 'Log out'}
          </AppText>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
