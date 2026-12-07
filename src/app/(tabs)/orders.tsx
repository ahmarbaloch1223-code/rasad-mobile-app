import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, OfflineBanner } from '@/components/common';
import { AppText, Badge, Card, Pill, Skeleton } from '@/components/ui';
import { useOrders } from '@/hooks/useOrders';
import { useTheme } from '@/theme/ThemeProvider';

export default function OrdersScreen() {
  const theme = useTheme();
  const [filter, setFilter] = useState('All');
  const [refreshing, setRefreshing] = useState(false);
  const orders = useOrders();
  const refresh = async () => {
    setRefreshing(true);
    await orders.refetch();
    setRefreshing(false);
  };
  const filtered = orders.data?.filter(
    (o) =>
      filter === 'All' ||
      (filter === 'Active' &&
        o.status !== 'delivered' &&
        o.status !== 'cancelled' &&
        o.status !== 'returned') ||
      (filter === 'Completed' && (o.status === 'delivered' || o.status === 'returned')),
  );
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <OfflineBanner visible={false} />
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        contentContainerStyle={{ padding: theme.spacing.lg, paddingBottom: 112 }}
      >
        <AppText variant="title">Orders</AppText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: theme.spacing.lg }}
          contentContainerStyle={{ gap: theme.spacing.sm }}
        >
          {['All', 'Active', 'Completed'].map((value) => (
            <Pill
              key={value}
              label={value}
              selected={filter === value}
              onPress={() => setFilter(value)}
            />
          ))}
        </ScrollView>
        {orders.isLoading ? (
          <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.lg }}>
            <Skeleton height={132} />
            <Skeleton height={132} />
          </View>
        ) : orders.isError ? (
          <EmptyState
            title="Orders unavailable"
            description="Your orders could not be loaded."
            actionLabel="Try again"
            onAction={() => void orders.refetch()}
          />
        ) : filtered?.length ? (
          <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.lg }}>
            {filtered.map((order) => (
              <Card key={order.id} elevated onPress={() => router.push(`/order/${order.id}`)}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <AppText variant="heading">#{order.number}</AppText>
                  <Badge
                    tone={
                      order.status === 'delivered'
                        ? 'success'
                        : order.status === 'cancelled'
                          ? 'danger'
                          : 'info'
                    }
                  >
                    {order.status.replaceAll('_', ' ')}
                  </Badge>
                </View>
                <AppText variant="caption" tone="secondary" style={{ marginTop: theme.spacing.sm }}>
                  {order.date} · {order.itemCount} items
                </AppText>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: theme.spacing.lg,
                  }}
                >
                  <AppText variant="numeric">Rs. {order.total.toLocaleString()}</AppText>
                  <AppText variant="label" tone="accent">
                    {order.eta}
                  </AppText>
                </View>
              </Card>
            ))}
          </View>
        ) : (
          <EmptyState title="No orders here" description="Your matching orders will appear here." />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
