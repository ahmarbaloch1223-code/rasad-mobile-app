import { apiRequest } from '@/services/apiClient';
import { cartService } from '@/services/cartService';
import { apiOrderService } from '@/services/orderService';

jest.mock('@/services/apiClient', () => ({
  apiRequest: jest.fn(),
}));
jest.mock('@/services/cartService', () => ({
  cartService: { getCart: jest.fn() },
}));

const request = jest.mocked(apiRequest);

describe('API order service', () => {
  beforeEach(() => request.mockReset());

  it('maps backend status, amount, item count, and display number', async () => {
    request.mockResolvedValue([
      {
        _id: 'mongo-order-id',
        number: 'RS-12345678',
        status: 'OUT_FOR_DELIVERY',
        totalPaisa: 845050,
        paymentMethod: 'COD',
        items: [{ quantity: 3 }, { quantity: 2 }],
        eta: 'Today, 5–7 PM',
        createdAt: '2026-12-07T08:00:00.000Z',
      },
    ]);

    await expect(apiOrderService.listOrders()).resolves.toEqual([
      {
        id: 'mongo-order-id',
        number: 'RS-12345678',
        date: new Date('2026-12-07T08:00:00.000Z').toLocaleDateString(),
        status: 'out_for_delivery',
        total: 8450.5,
        itemCount: 5,
        eta: 'Today, 5–7 PM',
        paymentMethod: 'COD',
      },
    ]);
  });

  it('keeps API errors visible instead of silently showing empty orders', async () => {
    request.mockRejectedValue(new Error('Network unavailable'));

    await expect(apiOrderService.listOrders()).rejects.toThrow('Network unavailable');
  });

  it('creates a COD order with the one-time address snapshot and idempotency key', async () => {
    request.mockResolvedValue({
      _id: 'mongo-order-id',
      number: 'RS-12345678',
      status: 'NEW',
      totalPaisa: 285000,
      paymentMethod: 'COD',
      items: [{ quantity: 1 }],
      createdAt: '2026-12-07T08:00:00.000Z',
    });

    await apiOrderService.placeOrder({
      idempotencyKey: 'mobile-checkout-123456789',
      addressSnapshot: {
        name: 'Shop Owner',
        phone: '+923001234567',
        line1: 'Shop 1, Main Road',
        city: 'Lahore',
      },
    });

    expect(request).toHaveBeenCalledWith(
      '/app/orders',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          idempotencyKey: 'mobile-checkout-123456789',
          addressSnapshot: {
            name: 'Shop Owner',
            phone: '+923001234567',
            line1: 'Shop 1, Main Road',
            city: 'Lahore',
          },
          paymentMethod: 'COD',
        }),
      }),
    );
  });

  it('sends an optional promo code for server-side checkout validation', async () => {
    request.mockResolvedValue({
      _id: 'mongo-order-id',
      number: 'RS-12345678',
      status: 'NEW',
      totalPaisa: 285000,
      paymentMethod: 'COD',
      items: [{ quantity: 1 }],
      createdAt: '2026-12-07T08:00:00.000Z',
    });

    await apiOrderService.placeOrder({
      idempotencyKey: 'mobile-checkout-promo-123',
      promoCode: ' save10 ',
      addressSnapshot: {
        name: 'Shop Owner',
        phone: '+923001234567',
        line1: 'Shop 1, Main Road',
        city: 'Lahore',
      },
    });

    expect(request).toHaveBeenCalledWith(
      '/app/orders',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          idempotencyKey: 'mobile-checkout-promo-123',
          addressSnapshot: {
            name: 'Shop Owner',
            phone: '+923001234567',
            line1: 'Shop 1, Main Road',
            city: 'Lahore',
          },
          promoCode: 'SAVE10',
          paymentMethod: 'COD',
        }),
      }),
    );
  });

  it('maps order timeline events and calls the customer timeline endpoint', async () => {
    request.mockResolvedValue([
      {
        _id: 'timeline-event-id',
        status: 'OUT_FOR_DELIVERY',
        note: 'Courier picked up the order',
        createdAt: '2026-12-07T08:00:00.000Z',
      },
    ]);

    await expect(apiOrderService.getTimeline('order/123')).resolves.toEqual([
      {
        id: 'timeline-event-id',
        status: 'out_for_delivery',
        note: 'Courier picked up the order',
        createdAt: '2026-12-07T08:00:00.000Z',
      },
    ]);
    expect(request).toHaveBeenCalledWith('/app/orders/order%2F123/timeline');
  });

  it('cancels an order and replaces the cart with the server reorder result', async () => {
    request.mockResolvedValueOnce({
      _id: 'mongo-order-id',
      number: 'RS-12345678',
      status: 'CANCELLED',
      totalPaisa: 845050,
      paymentMethod: 'COD',
      items: [],
      createdAt: '2026-12-07T08:00:00.000Z',
    });

    await expect(apiOrderService.cancelOrder('mongo-order-id')).resolves.toMatchObject({
      id: 'mongo-order-id',
      status: 'cancelled',
    });
    expect(request).toHaveBeenCalledWith('/app/orders/mongo-order-id/cancel', {
      method: 'POST',
    });

    request.mockResolvedValueOnce({ success: true });
    const cart = [{ productId: 'product-1', quantity: 2 }];
    jest.mocked(cartService.getCart).mockResolvedValueOnce(cart as never);
    await expect(apiOrderService.reorder('mongo-order-id')).resolves.toBe(cart);
    expect(request).toHaveBeenCalledWith('/app/orders/mongo-order-id/reorder', {
      method: 'POST',
    });
  });
});
