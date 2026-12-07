import { notifications, transactions } from '@/mocks/data';
import { apiRequest } from '@/services/apiClient';
import { cartService, type CartLine } from '@/services/cartService';
import type {
  NotificationItem,
  Order,
  OrderStatus,
  Transaction,
} from '@/types/models';

interface BackendOrder {
  _id: string;
  number: string;
  status:
    | 'NEW'
    | 'CONFIRMED'
    | 'PACKING'
    | 'OUT_FOR_DELIVERY'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'RETURNED';
  totalPaisa: number;
  paymentMethod: 'COD' | 'WALLET' | 'CARD';
  items: { quantity: number }[];
  eta?: string;
  createdAt: string;
}

export interface OrderTimelineEvent {
  id: string;
  status: OrderStatus;
  note: string;
  createdAt: string;
}

interface BackendTimelineEvent {
  _id: string;
  status: BackendOrder['status'];
  note?: string;
  createdAt: string;
}

function mapStatus(status: BackendOrder['status']): OrderStatus {
  switch (status) {
    case 'NEW':
      return 'placed';
    case 'CONFIRMED':
      return 'confirmed';
    case 'PACKING':
      return 'packed';
    case 'OUT_FOR_DELIVERY':
      return 'out_for_delivery';
    case 'DELIVERED':
      return 'delivered';
    case 'CANCELLED':
      return 'cancelled';
    case 'RETURNED':
      return 'returned';
  }
}

function mapOrder(order: BackendOrder): Order {
  return {
    id: order._id,
    number: order.number,
    date: new Date(order.createdAt).toLocaleDateString(),
    status: mapStatus(order.status),
    total: order.totalPaisa / 100,
    itemCount: order.items.reduce((total, item) => total + item.quantity, 0),
    eta: order.eta ?? 'Awaiting confirmation',
    paymentMethod: order.paymentMethod,
  };
}

export interface OrderService {
  listOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  placeOrder(input: {
    addressSnapshot: Record<string, string>;
    idempotencyKey: string;
    promoCode?: string;
  }): Promise<Order>;
  listTransactions(): Promise<Transaction[]>;
  listNotifications(): Promise<NotificationItem[]>;
}

export const apiOrderService: Pick<
  OrderService,
  'listOrders' | 'getOrder' | 'placeOrder'
> & {
  getTimeline(id: string): Promise<OrderTimelineEvent[]>;
  cancelOrder(id: string): Promise<Order>;
  reorder(id: string): Promise<CartLine[]>;
} = {
  async listOrders() {
    const orders = await apiRequest<BackendOrder[]>('/app/orders');
    return orders.map(mapOrder);
  },
  async getOrder(id) {
    try {
      const order = await apiRequest<BackendOrder>(`/app/orders/${encodeURIComponent(id)}`);
      return mapOrder(order);
    } catch (error) {
      if (error instanceof Error && error.message === 'Order not found') return undefined;
      throw error;
    }
  },
  async placeOrder(input) {
    const { promoCode, ...orderInput } = input;
    const order = await apiRequest<BackendOrder>('/app/orders', {
      method: 'POST',
      body: JSON.stringify({
        ...orderInput,
        ...(promoCode?.trim() ? { promoCode: promoCode.trim().toUpperCase() } : {}),
        paymentMethod: 'COD',
      }),
    });
    return mapOrder(order);
  },
  async getTimeline(id) {
    const events = await apiRequest<BackendTimelineEvent[]>(
      `/app/orders/${encodeURIComponent(id)}/timeline`,
    );
    return events.map((event) => ({
      id: event._id,
      status: mapStatus(event.status),
      note: event.note ?? '',
      createdAt: event.createdAt,
    }));
  },
  async cancelOrder(id) {
    const order = await apiRequest<BackendOrder>(
      `/app/orders/${encodeURIComponent(id)}/cancel`,
      { method: 'POST' },
    );
    return mapOrder(order);
  },
  async reorder(id) {
    await apiRequest(`/app/orders/${encodeURIComponent(id)}/reorder`, {
      method: 'POST',
    });
    return cartService.getCart();
  },
};

const mockWait = (milliseconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

export const mockOrderService = {
  async listTransactions() {
    await mockWait(260);
    return transactions;
  },
  async listNotifications() {
    await mockWait(220);
    return notifications;
  },
};
