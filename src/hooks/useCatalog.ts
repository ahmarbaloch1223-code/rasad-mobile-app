import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { bannerService } from '@/services/bannerService';
import { apiCatalogService } from '@/services/catalogService';
import { promotionService } from '@/services/promotionService';

export function useBanners(placement?: string) {
  return useQuery({
    queryKey: ['banners', placement],
    queryFn: () => bannerService.list(placement),
    staleTime: 60_000,
  });
}

export function useActivePromotions() {
  return useQuery({
    queryKey: ['active-promotions'],
    queryFn: () => promotionService.listActive(),
    staleTime: 60_000,
  });
}

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: () => apiCatalogService.listCategories() });
}

export function useProducts(query = '') {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query), 250);
    return () => clearTimeout(timeout);
  }, [query]);

  return useQuery({
    queryKey: ['products', debouncedQuery],
    queryFn: () => apiCatalogService.listProducts(debouncedQuery),
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => apiCatalogService.getProduct(id),
    enabled: Boolean(id),
  });
}
