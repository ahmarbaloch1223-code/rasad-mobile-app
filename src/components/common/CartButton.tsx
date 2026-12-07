import { router } from 'expo-router';
import { ShoppingCart } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useCart } from '@/hooks/useCart';
import { useTheme } from '@/theme/ThemeProvider';

export function CartButton() {
  const theme = useTheme();
  const cart = useCart();
  const itemCount = cart.data?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
      onPress={() => router.push('/cart')}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: theme.radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.surface,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <ShoppingCart size={20} color={theme.colors.text} />
      {itemCount > 0 ? (
        <View
          style={{
            position: 'absolute',
            top: -2,
            right: -2,
            minWidth: 20,
            height: 20,
            paddingHorizontal: 4,
            borderRadius: theme.radius.pill,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.danger,
            borderWidth: 2,
            borderColor: theme.colors.background,
          }}
        >
          <AppText
            variant="caption"
            style={{ color: '#FFFFFF', fontSize: 10, lineHeight: 12, fontWeight: '700' }}
          >
            {itemCount > 99 ? '99+' : itemCount}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}
