import { apiRequest } from '@/services/apiClient';
import { apiCatalogService, mapBackendProduct } from '@/services/catalogService';

jest.mock('@/services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const request = jest.mocked(apiRequest);

describe('API catalog service', () => {
  beforeEach(() => request.mockReset());

  it('maps backend product references, paisa prices, and remote images', async () => {
    request.mockImplementation(async <T>(path: string) => {
      if (path === '/app/categories') {
        return [{ _id: 'category-1', name: 'Rice', tone: '#EBCB81' }] as T;
      }
      if (path === '/app/brands') {
        return [{ _id: 'brand-1', name: 'Punjab Gold' }] as T;
      }
      if (path.startsWith('/app/products?')) {
        return {
          items: [
            {
              _id: 'product-1',
              name: 'Basmati Rice',
              brandId: 'brand-1',
              categoryId: 'category-1',
              unit: 'bag',
              pricePaisa: 285050,
              mrpPaisa: 300000,
              images: ['https://cdn.example.test/rice.jpg'],
              variants: [{ id: 'case', label: 'Case', multiplier: 12, pricePaisa: 3000000 }],
              bulkTiers: [{ minimum: 6, pricePerUnitPaisa: 270000 }],
            },
          ],
          hasNextPage: false,
        } as T;
      }
      throw new Error(`Unexpected API request: ${path}`);
    });

    const products = await apiCatalogService.listProducts('rice');

    expect(products).toEqual([
      {
        id: 'product-1',
        name: 'Basmati Rice',
        brand: 'Punjab Gold',
        category: 'category-1',
        imageTone: '#EBCB81',
        image: { uri: 'https://cdn.example.test/rice.jpg' },
        unit: 'bag',
        price: 2850.5,
        mrp: 3000,
        variants: [{ id: 'case', label: 'Case', multiplier: 12, price: 30000 }],
        bulkTiers: [{ minimum: 6, pricePerUnit: 2700 }],
      },
    ]);
  });

  it('finds products by brand name even when backend text search does not match the brand', async () => {
    request.mockImplementation(async <T>(path: string) => {
      if (path === '/app/categories') return [] as T;
      if (path === '/app/brands') return [{ _id: 'brand-1', name: 'Tapal Tea' }] as T;
      if (path.startsWith('/app/products?brandId=brand-1')) {
        return {
          items: [
            {
              _id: 'product-1',
              name: 'Tea',
              brandId: 'brand-1',
              categoryId: 'category-1',
              pricePaisa: 10000,
              mrpPaisa: 11000,
            },
          ],
          hasNextPage: false,
        } as T;
      }
      if (path.startsWith('/app/products?q=Tapal')) {
        return { items: [], hasNextPage: false } as T;
      }
      throw new Error(`Unexpected API request: ${path}`);
    });

    const products = await apiCatalogService.listProducts('Tapal');

    expect(products).toHaveLength(1);
    expect(products[0]?.brand).toBe('Tapal Tea');
  });

  it('shows bundled product photos and keeps products with no category visible', async () => {
    const seededProducts = [
      ['rice', 'Super Basmati Rice', 'super-basmati-rice', 'category-1'],
      ['oil', 'Sunflower Oil', 'sunflower-oil', 'category-2'],
      ['tea', 'Premium Tea', 'premium-tea', null],
      ['chips', 'Masala Chips', 'masala-chips', 'category-3'],
      ['powder', 'Washing Powder', 'washing-powder', 'category-4'],
      ['paste', 'Toothpaste', 'toothpaste', 'category-5'],
    ] as const;

    request.mockImplementation(async <T>(path: string) => {
      if (path === '/app/categories') {
        return [
          ...seededProducts
            .filter(([, , , categoryId]) => categoryId)
            .map(([, , , categoryId]) => ({ _id: categoryId, name: categoryId })),
          { _id: 'category-tea', slug: 'tea-coffee', name: 'Tea & Coffee' },
        ] as T;
      }
      if (path === '/app/brands') return [] as T;
      if (path.startsWith('/app/products?')) {
        return {
          items: seededProducts.map(([id, name, slug, categoryId]) => ({
            _id: id,
            name,
            slug,
            brandId: `brand-${id}`,
            categoryId,
            pricePaisa: 10000,
            mrpPaisa: 11000,
            images: [],
          })),
          hasNextPage: false,
        } as T;
      }
      throw new Error(`Unexpected API request: ${path}`);
    });

    const products = await apiCatalogService.listProducts();

    expect(products).toHaveLength(6);
    expect(products.every((product) => product.image !== undefined)).toBe(true);
    expect(products.find((product) => product.name === 'Premium Tea')?.category).toBe(
      'category-tea',
    );
    expect(products.find((product) => product.name === 'Premium Tea')?.image).toEqual(
      require('../assets/products/tea.jpg'),
    );
  });

  it('maps all 15 additional seeded products to bundled photos', () => {
    const products = [
      ['granulated-sugar', require('../assets/products/brown-sugar.jpg')],
      ['fresh-potatoes', require('../assets/products/potatoes.jpg')],
      ['red-lentils', require('../assets/products/red-lentils.jpg')],
      ['chickpeas', require('../assets/products/chickpeas.jpg')],
      ['canola-oil', require('../assets/products/canola-oil.jpg')],
      ['desi-ghee', require('../assets/products/desi-ghee.jpg')],
      ['green-tea', require('../assets/products/green-tea.jpg')],
      ['instant-coffee', require('../assets/products/instant-coffee.jpg')],
      ['instant-noodles', require('../assets/products/instant-noodles.jpg')],
      ['butter-biscuits', require('../assets/products/butter-biscuits.jpg')],
      ['chocolate-cookies', require('../assets/products/chocolate-cookies.jpg')],
      ['shampoo', require('../assets/products/shampoo.jpg')],
      ['hand-wash', require('../assets/products/hand-wash.jpg')],
      ['bath-soap', require('../assets/products/bath-soap.jpg')],
      ['dishwashing-liquid', require('../assets/products/dishwashing-liquid.jpg')],
    ] as const;

    for (const [slug, image] of products) {
      const product = mapBackendProduct(
        {
          _id: slug,
          slug,
          name: slug,
          brandId: 'brand-1',
          categoryId: 'category-1',
          pricePaisa: 10000,
          mrpPaisa: 11200,
          images: [],
        },
        new Map([['brand-1', 'Brand']]),
        new Map(),
      );
      expect(product.image).toEqual(image);
    }
  });
});
