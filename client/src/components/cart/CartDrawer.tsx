import { useEffect, useState } from 'react';
import { Minus, Plus, RefreshCw, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore.ts';
import { formatINR } from '../../utils/currency.ts';

export default function CartDrawer() {
  const items = useCartStore((state) => state.items);
  const isOpen = useCartStore((state) => state.isOpen);
  const syncing = useCartStore((state) => state.syncing);
  const syncNotice = useCartStore((state) => state.syncNotice);
  const closeCart = useCartStore((state) => state.closeCart);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const clearSyncNotice = useCartStore((state) => state.clearSyncNotice);
  const syncWithServer = useCartStore((state) => state.syncWithServer);

  const [checkoutMessageVisible, setCheckoutMessageVisible] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCheckoutMessageVisible(false);
      return;
    }

    void syncWithServer();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCart();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeCart, syncWithServer]);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  return (
    <div
      className={`fixed inset-0 z-50 transition-visibility duration-300 ${
        isOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className={`fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Drawer panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`fixed right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-border bg-canvas shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-bold text-heading">Your Cart</h2>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-canvas">
              {totalCount}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-medium text-muted hover:text-brand cursor-pointer"
              >
                Clear cart
              </button>
            )}
            <button
              type="button"
              onClick={closeCart}
              aria-label="Close cart"
              className="rounded-lg border border-border bg-surface p-1.5 text-muted hover:border-brand hover:text-heading cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Sync status / notice */}
        {syncing && (
          <div className="flex items-center gap-2 border-b border-border bg-surface px-5 py-2 text-xs text-muted">
            <RefreshCw className="h-3.5 w-3.5 animate-spin text-accent" />
            Checking latest prices &amp; stock...
          </div>
        )}

        {syncNotice && !syncing && (
          <div className="flex items-center justify-between gap-2 border-b border-accent/30 bg-accent/10 px-5 py-2 text-xs font-medium text-accent">
            <span>{syncNotice}</span>
            <button
              type="button"
              onClick={clearSyncNotice}
              aria-label="Dismiss sync notice"
              className="rounded p-0.5 hover:bg-accent/20 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-surface text-muted">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-heading">Your cart is empty</h3>
              <p className="mt-1 max-w-xs text-sm text-muted">
                Browse our catalog of CPUs, GPUs, memory, and storage to start your build.
              </p>
              <Link
                to="/shop"
                onClick={closeCart}
                className="mt-6 inline-flex items-center justify-center rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-heading hover:bg-brand-hover"
              >
                Continue shopping
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => {
                const isOutOfStock = item.stock <= 0;
                const atMaxStock = item.stock > 0 && item.quantity >= item.stock;
                const lineSubtotal = item.price * item.quantity;

                return (
                  <li
                    key={item.productId}
                    className="rounded-xl border border-border bg-surface p-3.5"
                  >
                    <div className="flex gap-3.5">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="h-18 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-canvas"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                              {item.brand}
                            </p>
                            <Link
                              to={`/product/${item.slug}`}
                              onClick={closeCart}
                              className="line-clamp-2 text-sm font-semibold text-heading hover:text-brand"
                            >
                              {item.name}
                            </Link>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            aria-label={`Remove ${item.name}`}
                            className="rounded p-1 text-muted hover:bg-surface-elevated hover:text-brand cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                          <span className="text-muted">{formatINR(item.price)} each</span>
                          {isOutOfStock ? (
                            <span className="rounded bg-brand/20 px-1.5 py-0.5 font-semibold text-brand-soft">
                              Out of stock
                            </span>
                          ) : (
                            atMaxStock && (
                              <span className="text-accent">Max stock ({item.stock})</span>
                            )
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                      <div className="inline-flex items-center rounded-lg border border-border bg-canvas">
                        <button
                          type="button"
                          onClick={() => setQuantity(item.productId, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="px-2.5 py-1.5 text-heading hover:text-brand disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-semibold text-heading">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity(item.productId, item.quantity + 1)}
                          disabled={isOutOfStock || atMaxStock}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="px-2.5 py-1.5 text-heading hover:text-brand disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-accent">
                        {formatINR(lineSubtotal)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Summary footer */}
        {items.length > 0 && (
          <div className="border-t border-border bg-surface p-5">
            <dl className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-muted">
                <dt>Subtotal</dt>
                <dd className="font-medium text-heading">{formatINR(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between text-muted">
                <dt>GST (18%)</dt>
                <dd className="font-medium text-heading">{formatINR(gst)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2 text-base font-bold">
                <dt className="text-heading">Total</dt>
                <dd className="text-lg text-accent">{formatINR(total)}</dd>
              </div>
            </dl>

            {checkoutMessageVisible && (
              <div className="mt-4 rounded-lg border border-accent/40 bg-accent/10 px-3.5 py-2.5 text-center text-xs font-semibold text-accent">
                Checkout coming soon
              </div>
            )}

            <button
              type="button"
              onClick={() => setCheckoutMessageVisible(true)}
              className="mt-4 w-full rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-heading shadow-lg shadow-brand/20 transition hover:bg-brand-hover cursor-pointer"
            >
              Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
