import type { NotificationItem, Order, Transaction } from '@/types/models';

export const orders: Order[] = [
  {
    id: 'RS-1048',
    number: 'RS-1048',
    date: '30 Nov, 2026',
    status: 'out_for_delivery',
    total: 8450,
    itemCount: 14,
    eta: 'Today, 5–7 PM',
    paymentMethod: 'COD',
  },
  {
    id: 'RS-1039',
    number: 'RS-1039',
    date: '28 Nov, 2026',
    status: 'delivered',
    total: 3920,
    itemCount: 8,
    eta: 'Delivered',
    paymentMethod: 'COD',
  },
  {
    id: 'RS-1021',
    number: 'RS-1021',
    date: '24 Nov, 2026',
    status: 'delivered',
    total: 12480,
    itemCount: 21,
    eta: 'Delivered',
    paymentMethod: 'COD',
  },
];

export const transactions: Transaction[] = [
  { id: 't1', title: 'Credit repayment', date: '29 Nov', amount: 5000, type: 'credit' },
  { id: 't2', title: 'Order RS-1048', date: '30 Nov', amount: 8450, type: 'debit' },
  { id: 't3', title: 'Cashback reward', date: '27 Nov', amount: 380, type: 'credit' },
];

export const notifications: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Your order is moving',
    body: 'RS-1048 is with the delivery rider.',
    time: '12 min ago',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Bulk saving unlocked',
    body: 'Rice and oil now have improved carton rates.',
    time: '2 hr ago',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Payment received',
    body: 'Your credit repayment was successful.',
    time: 'Yesterday',
    unread: false,
  },
];
