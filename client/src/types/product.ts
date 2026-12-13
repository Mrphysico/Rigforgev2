export const PRODUCT_CATEGORIES = [
  'CPU',
  'GPU',
  'Motherboard',
  'RAM',
  'Storage',
  'PSU',
  'Case',
  'Cooler',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export type ProductSort = 'newest' | 'price_asc' | 'price_desc';

export interface Product {
  _id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  brand: string;
  price: number;
  stock: number;
  image: string;
  description: string;
  specs: Record<string, unknown>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFilters {
  category?: string;
  search?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: ProductSort;
}
