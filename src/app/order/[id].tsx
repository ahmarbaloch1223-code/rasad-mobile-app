import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/common';
import { AppText, Badge, Button, Card, IconButton, Skeleton } from '@/components/ui';
import { useOrder, useOrderActions, useOrderTimeline } from '@/hooks/useOrders';
import { useTheme } from '@/theme/ThemeProvider';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = id ?? '';
  const order = useOrder(orderId);
  const timeline = useOrderTimeline(orderId);
  const { cancel, reorder } = useOrderActions(orderId);
  const theme = useTheme();
  if (order.isLoading)
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: theme.colors.background, padding: theme.spacing.lg }}
      >
        <Skeleton height={64} />
        <Skeleton height={220} style={{ marginTop: theme.spacing.lg }} />
      </SafeAreaView>
    );
  if (order.isError || !order.data)
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <ErrorState
          message="This order could not be loaded."
          onRetry={() => void order.refetch()}
        />
      </SafeAreaView>
    );
  const item = order.data;
  const canCancel = item.status === 'placed' || item.status === 'confirmed';
  const cancelOrder = () =>
    Alert.alert('Cancel this order?', 'This action cannot be undone.', [
      { text: 'Keep order', style: 'cancel' },
      {
        text: 'Cancel order',
        style: 'destructive',
        onPress: () => {
          void cancel.mutateAsync().catch((error: unknown) => {
            Alert.alert(
              'Unable to cancel order',
              error instanceof Error ? error.message : 'Please try again.',
            );
          });
        },
      },
    ]);
  const reorderItems = async () => {
    try {
      await reorder.mutateAsync();
      router.push('/cart');
    } catch (error) {
      Alert.alert(
        'Unable to reorder',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };
  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: theme.colors.background }}
    >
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
        <AppText variant="title">#{item.number}</AppText>
      </View>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, paddingBottom: 120 }}>
        <Card elevated>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText variant="heading">Order status</AppText>
            <Badge tone={item.status === 'delivered' ? 'success' : 'info'}>
              {item.status.replaceAll('_', ' ')}
            </Badge>
          </View>
          <AppText variant="numeric" style={{ marginTop: theme.spacing.lg }}>
            {item.eta}
          </AppText>
          {timeline.isLoading ? (
            <Skeleton height={88} style={{ marginTop: theme.spacing.md }} />
          ) : timeline.isError ? (
            <View style={{ marginTop: theme.spacing.md }}>
              <AppText tone="secondary">Tracking updates could not be loaded.</AppText>
              <Button variant="secondary" onPress={() => void timeline.refetch()}>
                Retry tracking
              </Button>
            </View>
          ) : timeline.data?.length ? (
            timeline.data.map((event) => (
            <View
              key={event.id}
              style={{
                paddingVertical: theme.spacing.sm,
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: theme.spacing.md,
              }}
            >
              <View
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: theme.radius.pill,
                  backgroundColor: theme.colors.accent,
                  marginTop: 3,
                }}
              />
              <View style={{ flex: 1 }}>
                <AppText variant="label">{event.status.replaceAll('_', ' ')}</AppText>
                {event.note ? <AppText tone="secondary">{event.note}</AppText> : null}
                <AppText variant="caption" tone="secondary">
                  {new Date(event.createdAt).toLocaleString()}
                </AppText>
              </View>
            </View>
            ))
          ) : (
            <AppText tone="secondary" style={{ marginTop: theme.spacing.md }}>
              No tracking updates yet.
            </AppText>
          )}
        </Card>
        <Card ruled style={{ marginTop: theme.spacing.lg }}>
          <AppText variant="heading">Payment</AppText>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginTop: theme.spacing.md,
            }}
          >
            <AppText tone="secondary">Payment method</AppText>
            <AppText variant="label">
              {item.paymentMethod === 'COD'
                ? 'Cash on Delivery'
                : item.paymentMethod === 'WALLET'
                  ? 'Wallet'
                  : 'Card'}
            </AppText>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginTop: theme.spacing.md,
            }}
          >
            <AppText tone="secondary">Total</AppText>
            <AppText variant="numeric">Rs. {item.total.toLocaleString()}</AppText>
          </View>
        </Card>
        <Button variant="secondary" fullWidth style={{ marginTop: theme.spacing.lg }}>
          View invoice
        </Button>
      </ScrollView>
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: theme.spacing.lg,
          backgroundColor: theme.colors.surface,
          borderTopWidth: 1,
          borderColor: theme.colors.border,
        }}
      >
        {canCancel ? (
          <Button
            variant="secondary"
            fullWidth
            loading={cancel.isPending}
            disabled={cancel.isPending}
            onPress={cancelOrder}
            style={{ marginBottom: theme.spacing.sm }}
          >
            Cancel order
          </Button>
        ) : null}
        <Button
          fullWidth
          loading={reorder.isPending}
          disabled={reorder.isPending}
          onPress={() => void reorderItems()}
        >
          Reorder
        </Button>
      </View>
    </SafeAreaView>
  );
}
