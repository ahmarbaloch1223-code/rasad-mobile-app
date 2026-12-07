import type { ImageSourcePropType } from 'react-native';

import { apiRequest } from '@/services/apiClient';
import type { Category, Product } from '@/types/models';

interface BackendCategory {
  _id: string;
  slug?: string;
  name: string;
  tone?: string;
}

type BackendCategoryReference = string | { _id: string; name?: string; tone?: string } | null;

interface BackendBrand {
  _id: string;
  name: string;
}

interface BackendVariant {
  id: string;
  label: string;
  multiplier: number;
  pricePaisa: number;
}

interface BackendBulkTier {
  minimum: number;
  pricePerUnitPaisa: number;
}

export interface BackendProduct {
  _id: string;
  slug?: string;
  name: string;
  brandId: string | { _id: string; name?: string };
  categoryId: BackendCategoryReference;
  unit?: string;
  pricePaisa: number;
  mrpPaisa: number;
  images?: string[];
  variants?: BackendVariant[];
  bulkTiers?: BackendBulkTier[];
  status?: string;
}

interface ProductPage {
  items: BackendProduct[];
  hasNextPage: boolean;
}

export interface CatalogService {
  listCategories(): Promise<Category[]>;
  listProducts(query?: string): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
}

const DEFAULT_IMAGE_TONE = '#E9E3D8';
const PAGE_SIZE = 100;
const PRODUCT_IMAGES: Record<string, ImageSourcePropType> = {
  'super-basmati-rice': require('../../assets/products/rice.jpg'),
  'sunflower-oil': require('../../assets/products/oil.jpg'),
  'premium-tea': require('../../assets/products/tea.jpg'),
  'masala-chips': require('../../assets/products/chips.jpg'),
  'washing-powder': require('../../assets/products/powder.jpg'),
  toothpaste: require('../../assets/products/paste.jpg'),
  'granulated-sugar': require('../../assets/products/brown-sugar.jpg'),
  'fresh-potatoes': require('../../assets/products/potatoes.jpg'),
  'red-lentils': require('../../assets/products/red-lentils.jpg'),
  chickpeas: require('../../assets/products/chickpeas.jpg'),
  'canola-oil': require('../../assets/products/canola-oil.jpg'),
  'desi-ghee': require('../../assets/products/desi-ghee.jpg'),
  'green-tea': require('../../assets/products/green-tea.jpg'),
  'instant-coffee': require('../../assets/products/instant-coffee.jpg'),
  'instant-noodles': require('../../assets/products/instant-noodles.jpg'),
  'butter-biscuits': require('../../assets/products/butter-biscuits.jpg'),
  'chocolate-cookies': require('../../assets/products/chocolate-cookies.jpg'),
  shampoo: require('../../assets/products/shampoo.jpg'),
  'hand-wash': require('../../assets/products/hand-wash.jpg'),
  'bath-soap': require('../../assets/products/bath-soap.jpg'),
  'dishwashing-liquid': require('../../assets/products/dishwashing-liquid.jpg'),
};
const PRODUCT_CATEGORY_SLUGS: Record<string, string> = {
  'premium-tea': 'tea-coffee',
};

function referenceId(reference: BackendCategoryReference): string {
  if (!reference) return '';
  return typeof reference === 'string' ? reference : reference._id;
}

function referenceName(reference: BackendProduct['brandId']): string | undefined {
  return typeof reference === 'string' ? undefined : reference.name;
}

function referenceTone(reference: BackendProduct['categoryId']): string | undefined {
  return !reference || typeof reference === 'string' ? undefined : reference.tone;
}

async function listProductPages(params: URLSearchParams): Promise<BackendProduct[]> {
  const items: BackendProduct[] = [];
  let page = 1;
  let hasNextPage: boolean;

  do {
    params.set('page', String(page));
    params.set('pageSize', String(PAGE_SIZE));
    const result = await apiRequest<ProductPage>(`/app/products?${params.toString()}`);
    items.push(...result.items);
    hasNextPage = result.hasNextPage;
    page += 1;
  } while (hasNextPage);

  return items;
}

export function mapBackendProduct(
  product: BackendProduct,
  brands: Map<string, string>,
  categories: Map<string, BackendCategory>,
): Product {
  const referencedCategoryId = referenceId(product.categoryId);
  const fallbackCategorySlug = product.slug ? PRODUCT_CATEGORY_SLUGS[product.slug] : undefined;
  const category =
    categories.get(referencedCategoryId) ??
    (fallbackCategorySlug
      ? [...categories.values()].find((item) => item.slug === fallbackCategorySlug)
      : undefined);
  const categoryId = category?._id ?? referencedCategoryId;
  const brandId = referenceId(product.brandId);
  const imageUrl = product.images?.find((image) => image.trim().length > 0);
  const image = imageUrl
    ? ({ uri: imageUrl } satisfies ImageSourcePropType)
    : product.slug
      ? PRODUCT_IMAGES[product.slug]
      : undefined;

  return {
    id: product._id,
    name: product.name,
    brand: referenceName(product.brandId) ?? brands.get(brandId) ?? 'Brand',
    category: categoryId,
    imageTone: category?.tone ?? referenceTone(product.categoryId) ?? DEFAULT_IMAGE_TONE,
    ...(image ? { image } : {}),
    unit: product.unit ?? 'unit',
    price: product.pricePaisa / 100,
    mrp: product.mrpPaisa / 100,
    variants: (product.variants ?? []).map((variant) => ({
      id: variant.id,
      label: variant.label,
      multiplier: variant.multiplier,
      price: variant.pricePaisa / 100,
    })),
    bulkTiers: (product.bulkTiers ?? []).map((tier) => ({
      minimum: tier.minimum,
      pricePerUnit: tier.pricePerUnitPaisa / 100,
    })),
  };
}

export const apiCatalogService: CatalogService = {
  async listCategories() {
    const results = await apiRequest<BackendCategory[]>('/app/categories');
    return results.map((category) => ({
      id: category._id,
      name: category.name,
      tone: category.tone ?? DEFAULT_IMAGE_TONE,
    }));
  },

  async listProducts(query) {
    const [categoryItems, brandItems] = await Promise.all([
      apiRequest<BackendCategory[]>('/app/categories'),
      apiRequest<BackendBrand[]>('/app/brands'),
    ]);
    const categories = new Map(categoryItems.map((category) => [category._id, category]));
    const brands = new Map(brandItems.map((brand) => [brand._id, brand.name]));
    const queryText = query?.trim() ?? '';
    const normalizedQuery = queryText.toLocaleLowerCase();
    const productRequests: Promise<BackendProduct[]>[] = [];

    if (normalizedQuery) {
      const productParams = new URLSearchParams({ q: queryText });
      productRequests.push(listProductPages(productParams));

      for (const brand of brandItems) {
        if (brand.name.toLocaleLowerCase().includes(normalizedQuery)) {
          productRequests.push(listProductPages(new URLSearchParams({ brandId: brand._id })));
        }
      }

      for (const category of categoryItems) {
        if (category.name.toLocaleLowerCase().includes(normalizedQuery)) {
          productRequests.push(listProductPages(new URLSearchParams({ categoryId: category._id })));
        }
      }
    } else {
      productRequests.push(listProductPages(new URLSearchParams()));
    }

    const pages = await Promise.all(productRequests);
    const uniqueProducts = new Map<string, BackendProduct>();
    for (const product of pages.flat()) uniqueProducts.set(product._id, product);

    return [...uniqueProducts.values()]
      .map((product) => mapBackendProduct(product, brands, categories))
      .filter(
        (product) =>
          !normalizedQuery ||
          `${product.name} ${product.brand} ${categories.get(product.category)?.name ?? ''}`
            .toLocaleLowerCase()
            .includes(normalizedQuery),
      );
  },

  async getProduct(id) {
    const product = await apiRequest<BackendProduct | null>(
      `/app/products/${encodeURIComponent(id)}`,
    );
    if (!product) return undefined;
    const [categoryItems, brandItems] = await Promise.all([
      apiRequest<BackendCategory[]>('/app/categories'),
      apiRequest<BackendBrand[]>('/app/brands'),
    ]);
    return mapBackendProduct(
      product,
      new Map(brandItems.map((brand) => [brand._id, brand.name])),
      new Map(categoryItems.map((category) => [category._id, category])),
    );
  },
};
