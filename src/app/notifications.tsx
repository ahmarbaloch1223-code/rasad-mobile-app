import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, OfflineBanner } from '@/components/common';
import { AppText, Button, Card, IconButton, Skeleton } from '@/components/ui';
import { useNotificationActions, useNotifications } from '@/hooks/useOrders';
import { useTheme } from '@/theme/ThemeProvider';

export default function NotificationsScreen() {
  const theme = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const notifications = useNotifications();
  const { markRead, markAllRead } = useNotificationActions();
  const refresh = async () => {
    setRefreshing(true);
    try {
      await notifications.refetch();
    } finally {
      setRefreshing(false);
    }
  };
  const showActionError = (error: unknown) =>
    Alert.alert(
      'Unable to update notifications',
      error instanceof Error ? error.message : 'Please try again.',
    );
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <OfflineBanner visible={false} />
      <View
        style={{
          height: 64,
          paddingHorizontal: theme.spacing.lg,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
        }}
      >
        <IconButton
          label="Go back"
          icon={<ArrowLeft size={20} color={theme.colors.text} />}
          onPress={() => router.back()}
        />
        <AppText variant="title">Notifications</AppText>
      </View>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        contentContainerStyle={{ padding: theme.spacing.lg, paddingBottom: theme.spacing.massive }}
      >
        {notifications.data?.some((item) => item.unread) ? (
          <Button
            variant="secondary"
            fullWidth
            loading={markAllRead.isPending}
            disabled={markAllRead.isPending}
            onPress={() => {
              void markAllRead.mutateAsync().catch(showActionError);
            }}
            style={{ marginBottom: theme.spacing.md }}
          >
            Mark all as read
          </Button>
        ) : null}
        {notifications.isLoading ? (
          <View style={{ gap: theme.spacing.sm }}>
            <Skeleton height={96} />
            <Skeleton height={96} />
          </View>
        ) : notifications.isError ? (
          <EmptyState
            title="Notifications unavailable"
            description="Please try again."
            actionLabel="Retry"
            onAction={() => void notifications.refetch()}
          />
        ) : notifications.data?.length ? (
          notifications.data.map((item) => (
            <Card
              key={item.id}
              ruled
              style={{
                marginBottom: theme.spacing.sm,
                borderLeftWidth: item.unread ? 4 : 0,
                borderLeftColor: theme.colors.primary,
              }}
            >
              <AppText variant="label">{item.title}</AppText>
              <AppText variant="body" tone="secondary" style={{ marginTop: theme.spacing.xs }}>
                {item.body}
              </AppText>
              <AppText variant="caption" tone="secondary" style={{ marginTop: theme.spacing.sm }}>
                {item.time}
              </AppText>
              {item.unread ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={() => {
                    void markRead.mutateAsync(item.id).catch(showActionError);
                  }}
                  style={{ alignSelf: 'flex-start', marginTop: theme.spacing.xs }}
                >
                  Mark as read
                </Button>
              ) : null}
            </Card>
          ))
        ) : (
          <EmptyState
            title="You're all caught up"
            description="New order and account updates will appear here."
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
