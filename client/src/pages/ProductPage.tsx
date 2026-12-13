import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, ShoppingCart, XCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ApiError, getProductBySlug } from '../api/products.ts';
import type { Product } from '../types/product.ts';
import { formatINR } from '../utils/currency.ts';

function formatSpecLabel(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .replace(/^./, (char) => char.toUpperCase());
}

function formatSpecValue(value: unknown): string {
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  if (Array.isArray(value)) {
    return value.join(', ');
  }
  if (value === null || value === undefined || value === '') {
    return '—';
  }
  return String(value);
}

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setError(null);

    getProductBySlug(slug, controller.signal)
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
        } else {
          setError(err instanceof Error ? err.message : 'Failed to load product');
        }
        setLoading(false);
      });

    return () => controller.abort();
  }, [slug, reloadKey]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-pulse">
        <div className="h-4 w-28 rounded bg-zinc-800" />
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div className="aspect-[4/3] rounded-2xl bg-zinc-900" />
          <div className="space-y-4">
            <div className="h-5 w-24 rounded bg-zinc-800" />
            <div className="h-9 w-3/4 rounded bg-zinc-800" />
            <div className="h-8 w-36 rounded bg-zinc-800" />
            <div className="h-24 w-full rounded bg-zinc-900" />
            <div className="h-12 w-full rounded-lg bg-zinc-800" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-rose-300">
          404
        </span>
        <h1 className="mt-4 text-3xl font-bold text-zinc-50">Product not found</h1>
        <p className="mt-2 text-sm text-zinc-400">
          The component you&apos;re looking for doesn&apos;t exist or is no longer available.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shop
        </Link>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-8">
          <p className="text-sm font-medium text-rose-200">{error ?? 'Unable to load product.'}</p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-cyan-400 cursor-pointer"
            >
              Retry
            </button>
            <Link
              to="/shop"
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 hover:border-zinc-600"
            >
              Back to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const inStock = product.stock > 0;
  const specEntries = Object.entries(product.specs ?? {});

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-cyan-400 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-start">
        {/* Large Image */}
        <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
          <img
            src={product.image}
            alt={product.name}
            className="aspect-[4/3] w-full object-cover"
          />
        </div>

        {/* Product info */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
            >
              {product.category}
            </Link>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              {product.brand}
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <span className="text-3xl font-extrabold text-cyan-400">
              {formatINR(product.price)}
            </span>

            {inStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                In stock ({product.stock} available)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300">
                <XCircle className="h-3.5 w-3.5" />
                Out of stock
              </span>
            )}
          </div>

          <p className="mt-6 leading-relaxed text-zinc-300">{product.description}</p>

          <div className="mt-8">
            <button
              type="button"
              disabled
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500/40 px-6 py-3.5 text-sm font-semibold text-zinc-950 opacity-70 cursor-not-allowed sm:w-auto sm:min-w-56"
            >
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </button>
            <p className="mt-2 text-xs text-zinc-500">
              Shopping cart will be enabled in the next update.
            </p>
          </div>

          {/* Specs table */}
          <div className="mt-10">
            <h2 className="text-lg font-semibold text-zinc-100">Specifications</h2>
            {specEntries.length === 0 ? (
              <p className="mt-3 text-sm text-zinc-500">No specifications listed.</p>
            ) : (
              <div className="mt-3 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50">
                <table className="w-full text-left text-sm">
                  <tbody className="divide-y divide-zinc-800">
                    {specEntries.map(([key, value]) => (
                      <tr key={key} className="hover:bg-zinc-900/80">
                        <th
                          scope="row"
                          className="w-2/5 px-4 py-3 font-medium text-zinc-400"
                        >
                          {formatSpecLabel(key)}
                        </th>
                        <td className="px-4 py-3 text-zinc-100">{formatSpecValue(value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
