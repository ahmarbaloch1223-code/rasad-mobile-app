import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthProvider';
import { ErrorState } from '@/components/common';
import { AppText, Button, Card, IconButton, Input, Skeleton } from '@/components/ui';
import { useCart, usePlaceOrder } from '@/hooks/useCart';
import { useAddresses } from '@/hooks/useOrders';
import { useTheme } from '@/theme/ThemeProvider';

function createIdempotencyKey(): string {
  return `mobile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export default function CheckoutScreen() {
  const theme = useTheme();
  const auth = useAuth();
  const cart = useCart();
  const addresses = useAddresses();
  const placeOrder = usePlaceOrder();
  const [deliveryName, setDeliveryName] = useState(auth.profile?.fullName ?? '');
  const [phone, setPhone] = useState(auth.profile?.phone ?? '');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState('');
  const [idempotencyKey] = useState(createIdempotencyKey);
  const items = cart.data ?? [];
  const applyAddress = (addressId: string) => {
    const address = addresses.data?.find((item) => item.id === addressId);
    if (!address) return;
    setSelectedAddressId(address.id);
    setDeliveryName(address.name);
    setPhone(address.phone.replace(/\D/g, '').replace(/^92/, ''));
    setAddressLine(address.line);
    setCity(address.city);
  };
  const subtotal = items.reduce((sum, item) => {
    const variantPrice =
      item.product.variants.find((variant) => variant.id === item.variantId)?.price ??
      item.product.price;
    return sum + variantPrice * item.quantity;
  }, 0);

  const submit = async () => {
    if (!items.length) {
      setSubmitError('Your cart is empty.');
      return;
    }
    if (deliveryName.trim().length < 2) {
      setSubmitError('Enter the recipient name.');
      return;
    }
    if (!/^3\d{9}$/.test(phone.replace(/\D/g, ''))) {
      setSubmitError('Enter a valid Pakistani mobile number.');
      return;
    }
    if (addressLine.trim().length < 5 || city.trim().length < 2) {
      setSubmitError('Enter a complete delivery address and city.');
      return;
    }

    setSubmitError('');
    try {
      const order = await placeOrder.mutateAsync({
        idempotencyKey,
        ...(promoCode.trim() ? { promoCode: promoCode.trim().toUpperCase() } : {}),
        addressSnapshot: {
          name: deliveryName.trim(),
          phone: `+92${phone.replace(/\D/g, '')}`,
          line1: addressLine.trim(),
          city: city.trim(),
        },
      });
      router.replace({
        pathname: '/order-success',
        params: {
          id: order.id,
          number: order.number,
          total: String(order.total),
        },
      });
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error ? error.message : 'Could not place your order. Please try again.',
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
        <AppText variant="title">Checkout</AppText>
      </View>

      {cart.isLoading ? (
        <View style={{ padding: theme.spacing.lg, gap: theme.spacing.md }}>
          <Skeleton height={180} />
          <Skeleton height={110} />
        </View>
      ) : cart.isError ? (
        <ErrorState message="Your cart could not be loaded." onRetry={() => void cart.refetch()} />
      ) : !items.length ? (
        <ErrorState
          message="Your cart is empty. Add products before checking out."
          onRetry={() => router.replace('/cart')}
        />
      ) : (
        <>
          <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, paddingBottom: 180 }}>
            <AppText variant="heading">Delivery details</AppText>
            <AppText variant="caption" tone="secondary" style={{ marginTop: theme.spacing.xs }}>
              Choose a saved address or enter a one-time delivery address.
            </AppText>
            {addresses.data?.length ? (
              <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
                {addresses.data.map((address) => (
                  <Card
                    key={address.id}
                    ruled
                    onPress={() => applyAddress(address.id)}
                    style={{
                      borderColor:
                        selectedAddressId === address.id
                          ? theme.colors.accent
                          : theme.colors.border,
                    }}
                  >
                    <AppText variant="label">
                      {address.label}{address.isDefault ? ' · Default' : ''}
                    </AppText>
                    <AppText variant="caption" tone="secondary">
                      {address.name} · {address.phone}
                    </AppText>
                    <AppText variant="caption" tone="secondary">
                      {address.line}, {address.city}
                    </AppText>
                  </Card>
                ))}
              </View>
            ) : null}
            {addresses.isError ? (
              <AppText tone="danger" style={{ marginTop: theme.spacing.sm }}>
                Saved addresses could not be loaded. You can still enter an address below.
              </AppText>
            ) : null}
            <Button
              variant="ghost"
              onPress={() => router.push('/addresses')}
              style={{ alignSelf: 'flex-start', marginTop: theme.spacing.xs }}
            >
              Manage saved addresses
            </Button>
            <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.lg }}>
              <Input
                label="Recipient name"
                value={deliveryName}
                onChangeText={setDeliveryName}
                autoCapitalize="words"
                placeholder="Name"
              />
              <Input
                label="Pakistani mobile number"
                value={phone}
                onChangeText={(value) => setPhone(value.replace(/\D/g, '').slice(-10))}
                keyboardType="phone-pad"
                placeholder="3001234567"
                maxLength={10}
                leading={<AppText variant="label">+92</AppText>}
              />
              <Input
                label="Street address / shop"
                value={addressLine}
                onChangeText={setAddressLine}
                autoCapitalize="words"
                placeholder="Shop number, street, area"
              />
              <Input
                label="City"
                value={city}
                onChangeText={setCity}
                autoCapitalize="words"
                placeholder="Lahore"
              />
            </View>

            <AppText variant="heading" style={{ marginTop: theme.spacing.xl }}>
              Payment
            </AppText>
            <Card ruled style={{ marginTop: theme.spacing.sm }}>
              <AppText variant="label">Cash on Delivery</AppText>
              <AppText variant="caption" tone="secondary" style={{ marginTop: theme.spacing.xs }}>
                Online card and wallet payments are not enabled in this checkout.
              </AppText>
            </Card>

            <AppText variant="heading" style={{ marginTop: theme.spacing.xl }}>
              Promo code
            </AppText>
            <View style={{ marginTop: theme.spacing.sm }}>
              <Input
                label="Optional promo code"
                value={promoCode}
                onChangeText={(value) => setPromoCode(value.toUpperCase())}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={40}
                placeholder="Enter code"
              />
              <AppText variant="caption" tone="secondary" style={{ marginTop: theme.spacing.xs }}>
                The server checks availability, order minimums, category eligibility, and usage
                limits when you place the order.
              </AppText>
            </View>

            <AppText variant="heading" style={{ marginTop: theme.spacing.xl }}>
              Order summary
            </AppText>
            <Card ruled style={{ marginTop: theme.spacing.sm }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <AppText tone="secondary">Estimated items subtotal</AppText>
                <AppText variant="numeric">Rs. {subtotal.toLocaleString()}</AppText>
              </View>
              <AppText variant="caption" tone="secondary" style={{ marginTop: theme.spacing.sm }}>
                Taxes, promotion discounts, stock availability, and delivery charges are calculated
                by the server when the order is placed.
              </AppText>
            </Card>

            {submitError ? (
              <AppText
                accessibilityRole="alert"
                variant="caption"
                tone="danger"
                style={{ marginTop: theme.spacing.lg }}
              >
                {submitError}
              </AppText>
            ) : null}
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
            <Button
              fullWidth
              size="lg"
              loading={placeOrder.isPending}
              disabled={!items.length}
              onPress={() => void submit()}
            >
              Place COD order
            </Button>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
