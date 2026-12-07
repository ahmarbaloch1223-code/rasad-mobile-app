import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Alert, Image, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, ErrorState } from '@/components/common';
import { AppText, Button, Card, IconButton, QuantityStepper, Skeleton } from '@/components/ui';
import { useCart, useCartActions } from '@/hooks/useCart';
import { useTheme } from '@/theme/ThemeProvider';

export default function CartScreen() {
  const theme = useTheme();
  const cart = useCart();
  const actions = useCartActions();
  const items = cart.data ?? [];
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => {
    const unitPrice =
      item.product.variants.find((variant) => variant.id === item.variantId)?.price ??
      item.product.price;
    return sum + unitPrice * item.quantity;
  }, 0);
  const showError = (error: unknown) =>
    Alert.alert(
      'Cart update failed',
      error instanceof Error ? error.message : 'Please try again.',
    );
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
        <AppText variant="title">Cart · {itemCount} items</AppText>
      </View>
      {cart.isLoading ? (
        <View style={{ padding: theme.spacing.lg, gap: theme.spacing.md }}>
          <Skeleton height={100} />
          <Skeleton height={100} />
        </View>
      ) : cart.isError ? (
        <ErrorState message="Your cart could not be loaded." onRetry={() => void cart.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Add your regular stock to continue."
          actionLabel="Browse catalog"
          onAction={() => router.push('/(tabs)/catalog')}
        />
      ) : (
        <>
          <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, paddingBottom: 220 }}>
            {items.map((item) => (
              <Card
                key={`${item.product.id}-${item.variantId}`}
                ruled
                style={{
                  marginBottom: theme.spacing.sm,
                  flexDirection: 'row',
                  gap: theme.spacing.md,
                  alignItems: 'center',
                }}
              >
                <View
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: theme.radius.md,
                    backgroundColor: theme.isDark
                      ? theme.colors.surfaceAlt
                      : item.product.imageTone,
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  {item.product.image ? (
                    <Image
                      source={item.product.image}
                      resizeMode="cover"
                      style={{ width: 68, height: 68 }}
                    />
                  ) : null}
                </View>
                <View style={{ flex: 1 }}>
                  <AppText variant="label">{item.product.name}</AppText>
                  <AppText variant="caption" tone="secondary">
                    {item.product.variants.find((variant) => variant.id === item.variantId)?.label ??
                      item.product.unit}
                  </AppText>
                  <QuantityStepper
                    value={item.quantity}
                    onChange={(quantity) =>
                      void actions
                        .updateItem(item.product.id, item.variantId, quantity)
                        .catch(showError)
                    }
                  />
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <AppText variant="numeric">
                    Rs.{' '}
                    {(
                      (item.product.variants.find((v) => v.id === item.variantId)?.price ??
                        item.product.price) * item.quantity
                    ).toLocaleString()}
                  </AppText>
                  <Button
                    variant="ghost"
                    size="sm"
                    onPress={() =>
                      void actions.removeItem(item.product.id, item.variantId).catch(showError)
                    }
                  >
                    Remove
                  </Button>
                </View>
              </Card>
            ))}
          </ScrollView>
          <View
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              padding: theme.spacing.lg,
              paddingBottom: theme.spacing.xl,
              backgroundColor: theme.colors.surface,
              borderTopWidth: 1,
              borderColor: theme.colors.border,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <AppText tone="secondary">Subtotal</AppText>
              <AppText variant="numeric">Rs. {subtotal.toLocaleString()}</AppText>
            </View>
            <AppText
              variant="caption"
              tone="secondary"
              style={{ marginVertical: theme.spacing.sm }}
            >
              Final delivery and tax charges are calculated at checkout.
            </AppText>
            <Button
              fullWidth
              size="lg"
              onPress={() => router.push('/checkout')}
            >
              Continue to checkout
            </Button>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
