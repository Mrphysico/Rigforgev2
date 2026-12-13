import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingCart, XCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ApiError, getProductBySlug } from '../api/products.ts';
import { useCartStore } from '../store/cartStore.ts';
import { toCartProduct } from '../types/cart.ts';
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
  const addItem = useCartStore((state) => state.addItem);
  const cartItems = useCartStore((state) => state.items);

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setQuantity(1);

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
        <div className="h-4 w-28 rounded bg-border" />
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div className="aspect-[4/3] rounded-2xl bg-surface" />
          <div className="space-y-4">
            <div className="h-5 w-24 rounded bg-border" />
            <div className="h-9 w-3/4 rounded bg-border" />
            <div className="h-8 w-36 rounded bg-border" />
            <div className="h-24 w-full rounded bg-surface" />
            <div className="h-12 w-full rounded-lg bg-border" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <span className="rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand">
          404
        </span>
        <h1 className="mt-4 text-3xl font-bold text-heading">Product not found</h1>
        <p className="mt-2 text-sm text-muted">
          The component you&apos;re looking for doesn&apos;t exist or is no longer available.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-heading hover:bg-brand-hover"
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
        <div className="rounded-xl border border-brand/40 bg-brand/10 p-8">
          <p className="text-sm font-medium text-brand-soft">
            {error ?? 'Unable to load product.'}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-heading hover:bg-brand-hover cursor-pointer"
            >
              Retry
            </button>
            <Link
              to="/shop"
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-heading hover:border-brand"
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
  const inCartQty = cartItems.find((item) => item.productId === product._id)?.quantity ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-brand transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-start">
        {/* Large Image */}
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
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
              className="rounded-md border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent hover:bg-accent/20"
            >
              {product.category}
            </Link>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">
              {product.brand}
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-heading sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <span className="text-3xl font-extrabold text-accent">
              {formatINR(product.price)}
            </span>

            {inStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                <CheckCircle2 className="h-3.5 w-3.5" />
                In stock ({product.stock} available)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/50 bg-brand/15 px-3 py-1 text-xs font-semibold text-brand-soft">
                <XCircle className="h-3.5 w-3.5" />
                Out of stock
              </span>
            )}
          </div>

          <p className="mt-6 leading-relaxed text-body">{product.description}</p>

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-4">
              {/* Quantity selector */}
              <div className="inline-flex items-center rounded-lg border border-border bg-surface">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={!inStock || quantity <= 1}
                  aria-label="Decrease quantity"
                  className="px-3 py-3 text-heading hover:text-brand disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-10 text-center text-sm font-semibold text-heading">
                  {inStock ? quantity : 0}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={!inStock || quantity >= product.stock}
                  aria-label="Increase quantity"
                  className="px-3 py-3 text-heading hover:text-brand disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Add to Cart button */}
              <button
                type="button"
                disabled={!inStock}
                onClick={() => addItem(toCartProduct(product), quantity)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3.5 text-sm font-semibold text-heading shadow-lg shadow-brand/25 transition hover:bg-brand-hover disabled:border disabled:border-brand/30 disabled:bg-brand/40 disabled:text-heading/60 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer sm:flex-none sm:min-w-56"
              >
                <ShoppingCart className="h-4 w-4" />
                {inStock ? 'Add to Cart' : 'Out of stock'}
              </button>
            </div>

            {inStock && inCartQty > 0 && (
              <p className="mt-2.5 text-xs text-muted">
                {inCartQty >= product.stock
                  ? `Maximum available stock (${product.stock}) is already in your cart.`
                  : `${inCartQty} currently in your cart.`}
              </p>
            )}
          </div>

          {/* Specs table */}
          <div className="mt-10">
            <h2 className="text-lg font-semibold text-heading">Specifications</h2>
            {specEntries.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No specifications listed.</p>
            ) : (
              <div className="mt-3 overflow-hidden rounded-xl border border-border bg-surface">
                <table className="w-full text-left text-sm">
                  <tbody className="divide-y divide-border">
                    {specEntries.map(([key, value]) => (
                      <tr key={key} className="hover:bg-surface-elevated">
                        <th scope="row" className="w-2/5 px-4 py-3 font-medium text-muted">
                          {formatSpecLabel(key)}
                        </th>
                        <td className="px-4 py-3 text-heading">{formatSpecValue(value)}</td>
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
