import { useEffect, useState } from 'react';
import { ChevronDown, Loader2, Package, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cancelOrder, getMyOrders } from '../api/orders.ts';
import type { Order } from '../types/order.ts';
import { formatINR } from '../utils/currency.ts';
import { getOrderStatusMeta } from '../utils/orderStatus.ts';

function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getMyOrders(controller.signal)
      .then((data) => {
        setOrders(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err.message : 'Failed to load orders');
        setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey]);

  const handleCancelOrder = async (orderId: string) => {
    setCancelError(null);
    setCancellingId(orderId);
    try {
      const updated = await cancelOrder(orderId);
      setOrders((prev) => prev.map((item) => (item.orderId === orderId ? updated : item)));
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : 'Failed to cancel order');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-border pb-5">
        <h1 className="text-3xl font-bold tracking-tight text-heading">My Orders</h1>
        <p className="mt-1 text-sm text-muted">
          Track order status, shipping addresses, and delivery details.
        </p>
      </div>

      {cancelError && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-brand/50 bg-brand/15 px-4 py-3 text-sm font-medium text-brand-soft"
        >
          {cancelError}
        </div>
      )}

      {loading ? (
        <div className="mt-8 space-y-4 animate-pulse">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-24 rounded-xl border border-border bg-surface p-5" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-xl border border-brand/40 bg-brand/10 p-6 text-center">
          <p className="text-sm font-medium text-brand-soft">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-4 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-heading hover:bg-brand-hover cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <Package className="h-12 w-12 text-muted" />
          <h2 className="mt-4 text-lg font-semibold text-heading">No orders yet</h2>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Once you place an order, it will appear here with payment and tracking updates.
          </p>
          <Link
            to="/shop"
            className="mt-6 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-heading hover:bg-brand-hover"
          >
            Shop Parts
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order.orderId;
            const statusMeta = getOrderStatusMeta(order.status);
            const canCancel =
              (order.paymentMethod === 'UPI' && order.status === 'awaiting_payment') ||
              (order.paymentMethod === 'COD' && order.status === 'cod_placed');

            return (
              <div
                key={order._id}
                className="overflow-hidden rounded-xl border border-border bg-surface transition hover:border-brand/50"
              >
                <button
                  type="button"
                  onClick={() => setExpandedOrderId(isExpanded ? null : order.orderId)}
                  aria-expanded={isExpanded}
                  className="flex w-full flex-col gap-3 p-5 text-left sm:flex-row sm:items-center sm:justify-between cursor-pointer"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-base font-bold text-heading">
                        {order.orderId}
                      </span>
                      <span className="rounded-md border border-border bg-canvas px-2 py-0.5 text-xs font-semibold text-muted">
                        {order.paymentMethod}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      Placed on {formatOrderDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-lg font-bold text-accent">{formatINR(order.total)}</span>
                    <ChevronDown
                      className={`h-5 w-5 text-muted transition-transform ${
                        isExpanded ? 'rotate-180 text-brand' : ''
                      }`}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-border bg-canvas/70 p-5">
                    <div className="grid gap-6 md:grid-cols-2">
                      {/* Items & Breakdown */}
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                          Items Ordered
                        </h3>
                        <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-surface px-4">
                          {order.items.map((item, index) => (
                            <li
                              key={`${item.product}-${index}`}
                              className="flex items-start justify-between gap-3 py-3 text-sm"
                            >
                              <div>
                                <p className="font-medium text-heading">{item.name}</p>
                                <p className="text-xs text-muted">
                                  Qty: {item.quantity} &times; {formatINR(item.price)}
                                </p>
                              </div>
                              <span className="font-semibold text-accent">
                                {formatINR(item.price * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <dl className="mt-3 space-y-1.5 px-1 text-xs">
                          <div className="flex justify-between text-muted">
                            <dt>Subtotal</dt>
                            <dd className="text-heading">{formatINR(order.subtotal)}</dd>
                          </div>
                          <div className="flex justify-between text-muted">
                            <dt>GST (18%)</dt>
                            <dd className="text-heading">{formatINR(order.gst)}</dd>
                          </div>
                          <div className="flex justify-between text-muted">
                            <dt>Shipping</dt>
                            <dd className="text-heading">
                              {order.shippingFee === 0 ? 'Free' : formatINR(order.shippingFee)}
                            </dd>
                          </div>
                          {order.codFee > 0 && (
                            <div className="flex justify-between text-muted">
                              <dt>COD Fee</dt>
                              <dd className="text-heading">{formatINR(order.codFee)}</dd>
                            </div>
                          )}
                          <div className="flex justify-between border-t border-border pt-1.5 text-sm font-bold">
                            <dt className="text-heading">Total</dt>
                            <dd className="text-accent">{formatINR(order.total)}</dd>
                          </div>
                        </dl>
                      </div>

                      {/* Shipping Address & Tracking */}
                      <div className="space-y-5">
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                            Shipping Address
                          </h3>
                          <div className="mt-3 rounded-xl border border-border bg-surface p-4 text-sm text-body">
                            <p className="font-semibold text-heading">
                              {order.shippingAddress.fullName}
                            </p>
                            <p className="mt-0.5 text-xs text-muted">
                              Phone: {order.shippingAddress.phone}
                            </p>
                            <p className="mt-2">{order.shippingAddress.line1}</p>
                            {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
                            <p>
                              {order.shippingAddress.city}, {order.shippingAddress.state} &ndash;{' '}
                              {order.shippingAddress.pincode}
                            </p>
                          </div>
                        </div>

                        <div>
                          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                            <Truck className="h-3.5 w-3.5 text-accent" />
                            Payment &amp; Tracking
                          </h3>
                          <div className="mt-3 space-y-1.5 rounded-xl border border-border bg-surface p-4 text-sm">
                            <p className="text-muted">
                              Payment Method:{' '}
                              <span className="font-medium text-heading">
                                {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'UPI / QR'}
                              </span>
                            </p>
                            {order.utrNumber && (
                              <p className="text-muted">
                                UTR Number:{' '}
                                <span className="font-mono font-medium text-accent">
                                  {order.utrNumber}
                                </span>
                              </p>
                            )}
                            <p className="text-muted">
                              Courier:{' '}
                              <span className="font-medium text-heading">
                                {order.courierName || 'Not assigned yet'}
                              </span>
                            </p>
                            <p className="text-muted">
                              Tracking Number:{' '}
                              <span className="font-mono font-medium text-heading">
                                {order.trackingNumber || 'Not assigned yet'}
                              </span>
                            </p>
                          </div>
                        </div>

                        {canCancel && (
                          <button
                            type="button"
                            disabled={cancellingId === order.orderId}
                            onClick={() => void handleCancelOrder(order.orderId)}
                            className="inline-flex items-center gap-2 rounded-lg border border-brand/50 bg-brand/10 px-4 py-2 text-xs font-semibold text-brand transition hover:bg-brand hover:text-heading disabled:opacity-60 cursor-pointer"
                          >
                            {cancellingId === order.orderId && (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            )}
                            Cancel Order
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
