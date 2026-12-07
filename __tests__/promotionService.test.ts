import { apiRequest } from '@/services/apiClient';
import {
  promotionDescription,
  promotionService,
} from '@/services/promotionService';

jest.mock('@/services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const request = jest.mocked(apiRequest);

describe('Promotion service', () => {
  beforeEach(() => request.mockReset());

  it('maps active promotion values and minimum order from paisa', async () => {
    request.mockResolvedValue([
      {
        _id: 'promotion-1',
        code: 'SAVE10',
        type: 'PERCENT',
        value: 10,
        minimumOrderPaisa: 250000,
        endsAt: '2026-12-31T23:59:59.000Z',
      },
    ]);

    const promotions = await promotionService.listActive();
    expect(promotions).toEqual([
      {
        id: 'promotion-1',
        code: 'SAVE10',
        type: 'PERCENT',
        value: 10,
        minimumOrder: 2500,
        endsAt: '2026-12-31T23:59:59.000Z',
      },
    ]);
    expect(request).toHaveBeenCalledWith('/app/promotions');
    expect(promotionDescription(promotions[0]!)).toBe('10% off');
  });

  it('describes fixed and free-delivery promotions without applying them', () => {
    expect(
      promotionDescription({
        id: 'fixed',
        code: 'LESS100',
        type: 'FIXED',
        value: 100,
        minimumOrder: 0,
        endsAt: '2026-12-31T23:59:59.000Z',
      }),
    ).toBe('Rs. 100 off');
    expect(
      promotionDescription({
        id: 'delivery',
        code: 'SHIPFREE',
        type: 'FREE_DELIVERY',
        value: 0,
        minimumOrder: 0,
        endsAt: '2026-12-31T23:59:59.000Z',
      }),
    ).toBe('Free delivery');
  });

  it('converts fixed-discount values from backend paisa to PKR for display', async () => {
    request.mockResolvedValue([
      {
        _id: 'fixed-promo',
        code: 'LESS100',
        type: 'FIXED',
        value: 10000,
        minimumOrderPaisa: 0,
        endsAt: '2026-12-31T23:59:59.000Z',
      },
    ]);

    const [promotion] = await promotionService.listActive();
    expect(promotion?.value).toBe(100);
    expect(promotion ? promotionDescription(promotion) : '').toBe('Rs. 100 off');
  });
});
