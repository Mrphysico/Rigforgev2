import { Link } from 'react-router-dom';
import type { Product } from '../../types/product.ts';
import { formatINR } from '../../utils/currency.ts';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const isOutOfStock = product.stock === 0;

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60 transition hover:border-cyan-500/50 hover:bg-zinc-900"
    >
      <div className="relative aspect-[3/2] w-full overflow-hidden bg-zinc-950">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />

        <span className="absolute left-3 top-3 rounded-md border border-zinc-700/80 bg-zinc-950/85 px-2 py-0.5 text-xs font-medium text-zinc-300 backdrop-blur">
          {product.category}
        </span>

        {isOutOfStock && (
          <span className="absolute right-3 top-3 rounded-md bg-rose-500/90 px-2.5 py-0.5 text-xs font-semibold text-white shadow">
            Out of stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-cyan-400">
            {product.brand}
          </p>
          <h2 className="mt-1 line-clamp-2 text-base font-semibold text-zinc-100 group-hover:text-cyan-300 transition-colors">
            {product.name}
          </h2>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3">
          <span className="text-lg font-bold text-zinc-50">{formatINR(product.price)}</span>
          <span className="text-xs font-medium text-zinc-400 group-hover:text-cyan-400 transition-colors">
            View &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}
