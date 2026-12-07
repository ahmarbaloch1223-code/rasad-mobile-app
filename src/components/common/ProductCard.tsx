import { Plus } from 'lucide-react-native';
import { Alert, Image, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { useCartActions } from '@/hooks/useCart';
import { useTheme } from '@/theme/ThemeProvider';
import type { Product } from '@/types/models';

type Props = { product: Product; onPress: () => void };

export function ProductCard({ product, onPress }: Props) {
  const theme = useTheme();
  const { addItem } = useCartActions();
  const add = async () => {
    try {
      await addItem(product.id, 'single', 1);
    } catch (error) {
      Alert.alert(
        'Could not add item',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };
  return (
    <Card elevated style={{ padding: 0, overflow: 'hidden' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${product.name}`}
        onPress={onPress}
        style={{
          height: 158,
          backgroundColor: theme.isDark ? theme.colors.surfaceAlt : product.imageTone,
        }}
      >
        {product.image ? (
          <Image
            source={product.image}
            accessibilityLabel={`${product.name} product`}
            resizeMode="cover"
            style={{ width: '100%', height: '100%' }}
          />
        ) : null}
      </Pressable>
      <View style={{ padding: theme.spacing.md }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`View ${product.name}`}
          onPress={onPress}
        >
          <AppText variant="label" numberOfLines={2}>
            {product.name}
          </AppText>
          <AppText variant="caption" tone="secondary" style={{ marginTop: theme.spacing.xs }}>
            {product.brand}
          </AppText>
          <AppText variant="caption" tone="secondary" style={{ marginTop: theme.spacing.xs }}>
            {product.unit}
          </AppText>
        </Pressable>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: theme.spacing.sm,
          }}
        >
          <View>
            <AppText variant="numeric">Rs. {product.price.toLocaleString()}</AppText>
            <AppText
              variant="caption"
              tone="secondary"
              style={{ textDecorationLine: 'line-through' }}
            >
              Rs. {product.mrp.toLocaleString()}
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name} to cart`}
            onPress={() => void add()}
            hitSlop={6}
            style={({ pressed }) => ({
              width: 40,
              height: 40,
              borderRadius: theme.radius.pill,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.colors.accent,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Plus size={20} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>
    </Card>
  );
}
