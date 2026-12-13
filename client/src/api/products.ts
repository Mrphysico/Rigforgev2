import type { Product, ProductFilters } from '../types/product.ts';
import { ApiError, apiFetch } from './client.ts';

export { ApiError };

export function getProducts(
  filters: ProductFilters = {},
  signal?: AbortSignal,
): Promise<Product[]> {
  const params = new URLSearchParams();

  if (filters.category) {
    params.set('category', filters.category);
  }
  if (filters.search) {
    params.set('search', filters.search);
  }
  if (filters.minPrice) {
    params.set('minPrice', filters.minPrice);
  }
  if (filters.maxPrice) {
    params.set('maxPrice', filters.maxPrice);
  }
  if (filters.sort) {
    params.set('sort', filters.sort);
  }

  const query = params.toString();
  return apiFetch<Product[]>(query ? `/api/products?${query}` : '/api/products', { signal });
}

export function getProductBySlug(slug: string, signal?: AbortSignal): Promise<Product> {
  return apiFetch<Product>(`/api/products/${encodeURIComponent(slug)}`, { signal });
}
