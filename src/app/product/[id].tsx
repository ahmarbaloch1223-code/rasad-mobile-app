import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, ShoppingCart } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Image, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/common';
import { AppText, Button, IconButton, QuantityStepper, Skeleton } from '@/components/ui';
import { useCartActions } from '@/hooks/useCart';
import { useProduct } from '@/hooks/useCatalog';
import { useTheme } from '@/theme/ThemeProvider';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = useProduct(id ?? '');
  const theme = useTheme();
  const cart = useCartActions();
  const [quantity, setQuantity] = useState(1);
  const [variant, setVariant] = useState('single');
  if (product.isLoading)
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: theme.colors.background, padding: theme.spacing.lg }}
      >
        <Skeleton height={340} />
        <Skeleton height={32} style={{ marginTop: theme.spacing.lg }} />
        <Skeleton height={120} style={{ marginTop: theme.spacing.lg }} />
      </SafeAreaView>
    );
  if (product.isError || !product.data)
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <ErrorState
          message="This product could not be loaded."
          onRetry={() => void product.refetch()}
        />
      </SafeAreaView>
    );
  const item = product.data;
  const selected = item.variants.find((v) => v.id === variant) ?? item.variants[0];
  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: theme.colors.background }}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View
          style={{
            height: 300,
            backgroundColor: theme.isDark ? theme.colors.surfaceAlt : item.imageTone,
            overflow: 'hidden',
          }}
        >
          {item.image ? (
            <Image
              source={item.image}
              accessibilityLabel={`${item.name} product`}
              resizeMode="cover"
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
                width: '100%',
                height: '100%',
              }}
            />
          ) : null}
          <IconButton
            label="Go back"
            icon={<ArrowLeft size={20} color={theme.colors.text} />}
            onPress={() => router.back()}
            style={{ position: 'absolute', top: theme.spacing.lg, left: theme.spacing.lg }}
          />
        </View>
        <View style={{ padding: theme.spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" tone="accent">
                {item.brand}
              </AppText>
              <AppText variant="display" style={{ marginTop: theme.spacing.xs }}>
                {item.name}
              </AppText>
            </View>
            <AppText variant="caption" tone="secondary">
              Availability confirmed at checkout
            </AppText>
          </View>
          <AppText variant="title" style={{ marginTop: theme.spacing.lg }}>
            Rs. {(selected?.price ?? item.price).toLocaleString()}
          </AppText>
          <AppText variant="heading" style={{ marginTop: theme.spacing.xxl }}>
            Choose pack
          </AppText>
          <View
            style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.md }}
          >
            {item.variants.map((v) => (
              <Button
                key={v.id}
                size="sm"
                variant={variant === v.id ? 'primary' : 'secondary'}
                onPress={() => setVariant(v.id)}
              >
                {v.label}
              </Button>
            ))}
          </View>
          <AppText variant="heading" style={{ marginTop: theme.spacing.xxl }}>
            Bulk pricing
          </AppText>
          {item.bulkTiers.map((tier) => (
            <View
              key={tier.minimum}
              style={{
                height: 56,
                borderBottomWidth: 1,
                borderColor: theme.colors.border,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <AppText variant="bodyMedium">{tier.minimum}+ packs</AppText>
              <AppText variant="numeric">Rs. {tier.pricePerUnit}</AppText>
            </View>
          ))}
        </View>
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
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: theme.spacing.md,
        }}
      >
        <QuantityStepper value={quantity} onChange={setQuantity} />
        <Button
          fullWidth
          onPress={() => {
            void cart
              .addItem(item.id, variant, quantity)
              .then(() => router.push('/cart'))
              .catch((error: unknown) =>
                Alert.alert(
                  'Could not add item',
                  error instanceof Error ? error.message : 'Please try again.',
                ),
              );
          }}
        >
          <ShoppingCart size={16} color={theme.colors.primaryText} /> Add to cart
        </Button>
      </View>
    </SafeAreaView>
  );
}
