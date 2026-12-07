import { apiRequest } from '@/services/apiClient';
import {
  apiCatalogService,
  mapBackendProduct,
  type BackendProduct,
} from '@/services/catalogService';
import type { CartItem } from '@/types/models';

interface BackendCart {
  items: {
    productId: BackendProduct | string | null;
    variantId: string;
    quantity: number;
  }[];
}

export interface CartLine extends CartItem {
  id: string;
}

async function mapCart(cart: BackendCart): Promise<CartLine[]> {
  const productIds = [
    ...new Set(
      cart.items
        .map((item) => item.productId)
        .filter((productId): productId is string => typeof productId === 'string'),
    ),
  ];
  const resolvedProducts = new Map(
    await Promise.all(
      productIds.map(async (productId) => [
        productId,
        await apiCatalogService.getProduct(productId),
      ] as const),
    ),
  );

  return cart.items.map((item) => {
    const product =
      typeof item.productId === 'string'
        ? resolvedProducts.get(item.productId)
        : item.productId;
    if (!product) {
      throw new Error('A product in your cart is no longer available. Contact support to remove it.');
    }
    const mappedProduct =
      'pricePaisa' in product
        ? mapBackendProduct(product, new Map(), new Map())
        : product;
    return {
      id: `${mappedProduct.id}:${item.variantId}`,
      product: mappedProduct,
      variantId: item.variantId,
      quantity: item.quantity,
    };
  });
}

export const cartService = {
  async getCart(): Promise<CartLine[]> {
    const cart = await apiRequest<BackendCart>('/app/cart');
    return mapCart(cart);
  },

  async addItem(productId: string, variantId: string, quantity: number): Promise<CartLine[]> {
    const cart = await apiRequest<BackendCart>('/app/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId, variantId, quantity }),
    });
    return mapCart(cart);
  },

  async updateItem(productId: string, variantId: string, quantity: number): Promise<CartLine[]> {
    await apiRequest(
      `/app/cart/items/${encodeURIComponent(productId)}/${encodeURIComponent(variantId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ quantity }),
      },
    );
    return this.getCart();
  },

  async removeItem(productId: string, variantId: string): Promise<CartLine[]> {
    await apiRequest(
      `/app/cart/items/${encodeURIComponent(productId)}/${encodeURIComponent(variantId)}`,
      {
        method: 'DELETE',
      },
    );
    return this.getCart();
  },
};
