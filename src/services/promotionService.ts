import { apiRequest } from '@/services/apiClient';

export interface ActivePromotion {
  id: string;
  code: string;
  type: 'PERCENT' | 'FIXED' | 'FREE_DELIVERY';
  value: number;
  minimumOrder: number;
  endsAt: string;
}

interface BackendPromotion {
  _id: string;
  code: string;
  type: ActivePromotion['type'];
  value: number;
  minimumOrderPaisa: number;
  endsAt: string;
}

export const promotionService = {
  async listActive(): Promise<ActivePromotion[]> {
    const promotions = await apiRequest<BackendPromotion[]>('/app/promotions');
    return promotions.map((promotion) => ({
      id: promotion._id,
      code: promotion.code,
      type: promotion.type,
      value: promotion.type === 'FIXED' ? promotion.value / 100 : promotion.value,
      minimumOrder: promotion.minimumOrderPaisa / 100,
      endsAt: promotion.endsAt,
    }));
  },
};

export function promotionDescription(promotion: ActivePromotion): string {
  switch (promotion.type) {
    case 'PERCENT':
      return `${promotion.value}% off`;
    case 'FIXED':
      return `Rs. ${promotion.value.toLocaleString()} off`;
    case 'FREE_DELIVERY':
      return 'Free delivery';
  }
}
