import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/auth/AuthProvider';
import { cartService } from '@/services/cartService';
import { apiOrderService } from '@/services/orderService';

export const cartQueryKey = (userId?: string) => ['cart', userId] as const;

export function useCart() {
  const auth = useAuth();
  return useQuery({
    queryKey: cartQueryKey(auth.profile?.id),
    queryFn: () => cartService.getCart(),
    enabled: auth.isAuthenticated,
  });
}

export function useCartActions() {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const updateCart = async (operation: ReturnType<typeof cartService.getCart>) => {
    const items = await operation;
    queryClient.setQueryData(cartQueryKey(auth.profile?.id), items);
    return items;
  };

  return {
    addItem: (productId: string, variantId: string, quantity: number) =>
      updateCart(cartService.addItem(productId, variantId, quantity)),
    updateItem: (productId: string, variantId: string, quantity: number) =>
      updateCart(cartService.updateItem(productId, variantId, quantity)),
    removeItem: (productId: string, variantId: string) =>
      updateCart(cartService.removeItem(productId, variantId)),
  };
}

export function usePlaceOrder() {
  const auth = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      addressSnapshot: Record<string, string>;
      idempotencyKey: string;
      promoCode?: string;
    }) =>
      apiOrderService.placeOrder(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: cartQueryKey(auth.profile?.id) }),
        queryClient.invalidateQueries({ queryKey: ['orders', auth.profile?.id] }),
      ]);
    },
  });
}
