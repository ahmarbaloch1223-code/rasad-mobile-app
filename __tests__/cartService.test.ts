import { apiRequest } from '@/services/apiClient';
import { cartService } from '@/services/cartService';

jest.mock('@/services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const request = jest.mocked(apiRequest);

describe('API cart service', () => {
  beforeEach(() => request.mockReset());

  it('maps a populated backend cart item and adds by product and variant', async () => {
    request.mockResolvedValue({
      items: [
        {
          productId: {
            _id: 'product-1',
            name: 'Tea',
            brandId: { _id: 'brand-1', name: 'Tapal' },
            categoryId: { _id: 'category-1', name: 'Tea', tone: '#C89B7D' },
            pricePaisa: 25000,
            mrpPaisa: 28000,
            variants: [{ id: 'single', label: '1 pack', multiplier: 1, pricePaisa: 25000 }],
          },
          variantId: 'single',
          quantity: 2,
        },
      ],
    });

    await expect(cartService.addItem('product-1', 'single', 2)).resolves.toMatchObject([
      {
        id: 'product-1:single',
        variantId: 'single',
        quantity: 2,
        product: {
          id: 'product-1',
          name: 'Tea',
          brand: 'Tapal',
          category: 'category-1',
          imageTone: '#C89B7D',
          price: 250,
        },
      },
    ]);
    expect(request).toHaveBeenCalledWith(
      '/app/cart/items',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ productId: 'product-1', variantId: 'single', quantity: 2 }),
      }),
    );
  });

  it('loads product details when the backend cart only returns product IDs', async () => {
    request
      .mockResolvedValueOnce({
        items: [{ productId: 'product-1', variantId: 'single', quantity: 3 }],
      })
      .mockResolvedValueOnce({
        _id: 'product-1',
        name: 'Tea',
        brandId: 'brand-1',
        categoryId: 'category-1',
        pricePaisa: 25000,
        mrpPaisa: 28000,
        variants: [{ id: 'single', label: '1 pack', multiplier: 1, pricePaisa: 25000 }],
      })
      .mockResolvedValueOnce([{ _id: 'category-1', name: 'Tea', tone: '#C89B7D' }])
      .mockResolvedValueOnce([{ _id: 'brand-1', name: 'Tapal' }]);

    await expect(cartService.addItem('product-1', 'single', 3)).resolves.toMatchObject([
      {
        id: 'product-1:single',
        variantId: 'single',
        quantity: 3,
        product: {
          id: 'product-1',
          name: 'Tea',
          brand: 'Tapal',
          category: 'category-1',
          price: 250,
        },
      },
    ]);
    expect(request).toHaveBeenNthCalledWith(2, '/app/products/product-1');
  });
});
