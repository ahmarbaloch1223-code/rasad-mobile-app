import type { Category, Product } from '@/types/models';

export const categories: Category[] = [
  { id: 'grains', name: 'Grains & Rice', count: 42, tone: '#EBCB81' },
  { id: 'oil', name: 'Cooking Oil', count: 28, tone: '#A9CDAF' },
  { id: 'tea', name: 'Tea & Coffee', count: 24, tone: '#D6A58A' },
  { id: 'snacks', name: 'Snacks', count: 56, tone: '#D5B8CF' },
  { id: 'personal', name: 'Personal Care', count: 35, tone: '#A4C7DC' },
  { id: 'home', name: 'Home Care', count: 31, tone: '#C6CFA3' },
];

const makeProduct = (
  id: number,
  name: string,
  brand: string,
  category: string,
  price: number,
  tone: string,
  image: number,
): Product => ({
  id: String(id),
  name,
  brand,
  category,
  imageTone: tone,
  image,
  unit: 'pack',
  price,
  mrp: Math.round(price * 1.12),
  stock: 48 + id,
  variants: [
    { id: 'single', label: '1 pack', multiplier: 1, price },
    { id: 'carton', label: 'Carton · 12 packs', multiplier: 12, price: price * 11.4 },
  ],
  bulkTiers: [
    { minimum: 6, pricePerUnit: price - 8 },
    { minimum: 12, pricePerUnit: price - 14 },
    { minimum: 24, pricePerUnit: price - 20 },
  ],
});

export const products: Product[] = [
  makeProduct(1, 'Super Basmati Rice', 'Punjab Gold', 'grains', 2850, '#E7C775', require('../../assets/products/rice.jpg')),
  makeProduct(2, 'Sunflower Oil', 'Mehran', 'oil', 1640, '#BFD99F', require('../../assets/products/oil.jpg')),
  makeProduct(3, 'Premium Tea', 'Tapal', 'tea', 980, '#C89B7D', require('../../assets/products/tea.jpg')),
  makeProduct(4, 'Masala Chips', 'Snackers', 'snacks', 120, '#D39DBD', require('../../assets/products/chips.jpg')),
  makeProduct(5, 'Washing Powder', 'Ariel', 'home', 540, '#90BBD1', require('../../assets/products/powder.jpg')),
  makeProduct(6, 'Toothpaste', 'Colgate', 'personal', 310, '#9CC8BD', require('../../assets/products/paste.jpg')),
  makeProduct(7, 'Brown Sugar', 'Khaas', 'grains', 210, '#C8A873', require('../../assets/products/sugar.jpg')),
  makeProduct(8, 'Instant Noodles', 'Shan', 'snacks', 145, '#E0B267', require('../../assets/products/noodles.jpg')),
];
