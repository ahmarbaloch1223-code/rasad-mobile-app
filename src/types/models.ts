import type { ImageSourcePropType } from 'react-native';

export type PackVariant = { id: string; label: string; multiplier: number; price: number };
export type BulkTier = { minimum: number; pricePerUnit: number };
export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  imageTone: string;
  image?: ImageSourcePropType;
  unit: string;
  price: number;
  mrp: number;
  stock?: number;
  variants: PackVariant[];
  bulkTiers: BulkTier[];
};
export type Category = { id: string; name: string; count?: number; tone: string };
export type Address = {
  id: string;
  label: string;
  name: string;
  phone: string;
  line: string;
  city: string;
  isDefault?: boolean;
};
export type CartItem = { product: Product; variantId: string; quantity: number };
export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned';
export type Order = {
  id: string;
  number: string;
  date: string;
  status: OrderStatus;
  total: number;
  itemCount: number;
  eta: string;
  paymentMethod: 'COD' | 'WALLET' | 'CARD';
};
export type Transaction = {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: 'credit' | 'debit';
};
export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
};
