import { useCartStore } from '@/store/cartStore';
import type { Product } from '@/types/models';

const product: Product = {
  id: '1',
  name: 'Test product',
  brand: 'Test brand',
  category: 'test',
  imageTone: '#FFFFFF',
  image: 1,
  unit: 'pack',
  price: 100,
  mrp: 120,
  stock: 10,
  variants: [{ id: 'single', label: '1 pack', multiplier: 1, price: 100 }],
  bulkTiers: [],
};

describe('cart store', () => {
  afterEach(() => useCartStore.getState().clear());

  it('adds a product and increments its quantity on subsequent presses', () => {
    const cart = useCartStore.getState();

    cart.add(product);
    cart.add(product);

    expect(useCartStore.getState().items).toEqual([{ product, variantId: 'single', quantity: 2 }]);
    expect(useCartStore.getState().itemCount()).toBe(2);
  });
});
