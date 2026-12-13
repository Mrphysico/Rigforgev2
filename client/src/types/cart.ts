import type { Product } from './product.ts';

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
}

export type CartProductInput = Omit<CartItem, 'quantity'>;

export function toCartProduct(product: Product): CartProductInput {
  return {
    productId: product._id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    price: product.price,
    image: product.image,
    stock: product.stock,
  };
}
