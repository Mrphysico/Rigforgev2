import type { Product, ProductFilters } from '../types/product.ts';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) {
        message = body.error;
      }
    } catch {
      // Ignore non-JSON error responses
    }
    throw new ApiError(response.status, message);
  }

  return (await response.json()) as T;
}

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
  return fetchJson<Product[]>(query ? `/api/products?${query}` : '/api/products', signal);
}

export function getProductBySlug(slug: string, signal?: AbortSignal): Promise<Product> {
  return fetchJson<Product>(`/api/products/${encodeURIComponent(slug)}`, signal);
}
