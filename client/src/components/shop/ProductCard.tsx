import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore.ts';
import { toCartProduct } from '../../types/cart.ts';
import type { Product } from '../../types/product.ts';
import { formatINR } from '../../utils/currency.ts';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const isOutOfStock = product.stock === 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition duration-200 hover:border-brand hover:shadow-brand-glow">
      <Link
        to={`/product/${product.slug}`}
        className="relative aspect-[3/2] w-full overflow-hidden bg-canvas"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />

        <span className="absolute left-3 top-3 rounded-md border border-accent/30 bg-canvas/90 px-2 py-0.5 text-xs font-semibold text-accent backdrop-blur">
          {product.category}
        </span>

        {isOutOfStock && (
          <span className="absolute right-3 top-3 rounded-md bg-brand px-2.5 py-0.5 text-xs font-semibold text-heading shadow">
            Out of stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <Link to={`/product/${product.slug}`} className="block">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            {product.brand}
          </p>
          <h2 className="mt-1 line-clamp-2 text-base font-semibold text-heading group-hover:text-brand transition-colors">
            {product.name}
          </h2>
        </Link>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
          <span className="text-lg font-bold text-accent">{formatINR(product.price)}</span>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addItem(toCartProduct(product), 1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-heading transition hover:bg-brand-hover disabled:bg-brand/40 disabled:text-heading/60 disabled:cursor-not-allowed cursor-pointer"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
}
