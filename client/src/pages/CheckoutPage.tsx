import { useEffect, useState, type FormEvent } from 'react';
import {
  Banknote,
  CheckCircle2,
  Loader2,
  QrCode,
  ShoppingBag,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createOrder, getOrderConfig } from '../api/orders.ts';
import UpiPaymentStep from '../components/checkout/UpiPaymentStep.tsx';
import { INDIAN_STATES } from '../data/indianStates.ts';
import { useAuthStore } from '../store/authStore.ts';
import { useCartStore } from '../store/cartStore.ts';
import type {
  Order,
  OrderConfig,
  PaymentInfo,
  PaymentMethod,
  ShippingAddress,
} from '../types/order.ts';
import { formatINR } from '../utils/currency.ts';

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^[1-9]\d{5}$/;

type AddressErrors = Partial<Record<keyof ShippingAddress, string>>;

type CheckoutStage =
  | { kind: 'form' }
  | { kind: 'cod_success'; order: Order }
  | { kind: 'upi_payment'; order: Order; paymentInfo: PaymentInfo }
  | { kind: 'upi_success'; order: Order };

export default function CheckoutPage() {
  const user = useAuthStore((state) => state.user);
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const syncWithServer = useCartStore((state) => state.syncWithServer);

  const [stage, setStage] = useState<CheckoutStage>({ kind: 'form' });

  const [address, setAddress] = useState<ShippingAddress>(() => ({
    fullName: user?.name ?? '',
    phone: user?.phone ?? '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
  }));
  const [fieldErrors, setFieldErrors] = useState<AddressErrors>({});

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [config, setConfig] = useState<OrderConfig | null>(null);
  const [configLoading, setConfigLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Pre-fill fullName/phone when user loads if still blank
  useEffect(() => {
    if (!user) {
      return;
    }
    setAddress((prev) => ({
      ...prev,
      fullName: prev.fullName || user.name,
      phone: prev.phone || user.phone || '',
    }));
  }, [user]);

  // Load checkout config & sync cart with server prices/stock
  useEffect(() => {
    const controller = new AbortController();
    setConfigLoading(true);

    getOrderConfig(controller.signal)
      .then((data) => {
        setConfig(data);
        setConfigLoading(false);
      })
      .catch(() => {
        setConfigLoading(false);
      });

    void syncWithServer();

    return () => controller.abort();
  }, [syncWithServer]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gst = Math.round(subtotal * 0.18);
  const shippingFee = config?.shippingFee ?? 0;
  const codFee = config?.codFee ?? 0;
  const codPotentialTotal = subtotal + gst + shippingFee + codFee;
  const codAllowed =
    config === null
      ? true
      : config.codEnabled && codPotentialTotal <= config.codMaxAmount;

  useEffect(() => {
    if (paymentMethod === 'COD' && config !== null && !codAllowed) {
      setPaymentMethod('UPI');
    }
  }, [paymentMethod, config, codAllowed]);

  const updateField = (field: keyof ShippingAddress, value: string) => {
    setAddress((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateAddress = (): { valid: boolean; normalized?: ShippingAddress } => {
    const errors: AddressErrors = {};
    const fullName = address.fullName.trim();
    const phone = address.phone.trim().replace(/[\s-]/g, '');
    const line1 = address.line1.trim();
    const line2 = address.line2?.trim() || '';
    const city = address.city.trim();
    const state = address.state.trim();
    const pincode = address.pincode.trim();

    if (fullName.length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!INDIAN_PHONE_REGEX.test(phone)) {
      errors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (line1.length < 3) {
      errors.line1 = 'Address line 1 is required.';
    }
    if (city.length < 2) {
      errors.city = 'City is required.';
    }
    if (!state) {
      errors.state = 'Please select a state.';
    }
    if (!PINCODE_REGEX.test(pincode)) {
      errors.pincode = 'Enter a valid 6-digit pincode.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return { valid: false };
    }

    return {
      valid: true,
      normalized: {
        fullName,
        phone,
        line1,
        ...(line2 ? { line2 } : {}),
        city,
        state,
        pincode,
      },
    };
  };

  const handlePlaceOrder = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const { valid, normalized } = validateAddress();
    if (!valid || !normalized) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await createOrder({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        shippingAddress: normalized,
        paymentMethod,
      });

      clearCart();

      if (paymentMethod === 'COD') {
        setStage({ kind: 'cod_success', order: response.order });
      } else if (response.paymentInfo) {
        setStage({
          kind: 'upi_payment',
          order: response.order,
          paymentInfo: response.paymentInfo,
        });
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to place order');
    } finally {
      setSubmitting(false);
    }
  };

  // Success & payment stages render even after cart is cleared
  if (stage.kind === 'cod_success') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-3xl font-bold text-heading">Order Placed Successfully!</h1>
          <p className="mt-2 text-sm text-muted">
            Order ID:{' '}
            <span className="font-mono font-semibold text-heading">{stage.order.orderId}</span>
          </p>

          <div className="mt-6 rounded-xl border border-border bg-canvas p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              Amount to Keep Ready for Courier
            </p>
            <p className="mt-1 text-3xl font-extrabold text-accent">
              {formatINR(stage.order.total)}
            </p>
            <p className="mt-3 text-sm font-medium text-heading">
              We will call you to confirm before shipping.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/orders"
              className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-heading hover:bg-brand-hover"
            >
              View My Orders
            </Link>
            <Link
              to="/shop"
              className="rounded-lg border border-border bg-canvas px-5 py-2.5 text-sm font-medium text-heading hover:border-brand"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (stage.kind === 'upi_payment') {
    return (
      <UpiPaymentStep
        order={stage.order}
        paymentInfo={stage.paymentInfo}
        onSuccess={(updatedOrder) => setStage({ kind: 'upi_success', order: updatedOrder })}
      />
    );
  }

  if (stage.kind === 'upi_success') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-3xl font-bold text-heading">
            Payment submitted. We will verify it and confirm your order.
          </h1>
          <p className="mt-3 text-sm text-muted">
            Order ID:{' '}
            <span className="font-mono font-semibold text-heading">{stage.order.orderId}</span>
            {stage.order.utrNumber && (
              <>
                {' '}
                &middot; UTR:{' '}
                <span className="font-mono font-semibold text-accent">
                  {stage.order.utrNumber}
                </span>
              </>
            )}
          </p>
          <p className="mt-2 text-sm text-muted">
            Order Total:{' '}
            <span className="font-bold text-accent">{formatINR(stage.order.total)}</span>
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/orders"
              className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-heading hover:bg-brand-hover"
            >
              View My Orders
            </Link>
            <Link
              to="/shop"
              className="rounded-lg border border-border bg-canvas px-5 py-2.5 text-sm font-medium text-heading hover:border-brand"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center sm:px-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-surface text-muted">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-heading">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted">
          Add PC components to your cart before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="mt-6 rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-heading hover:bg-brand-hover"
        >
          Shop
        </Link>
      </div>
    );
  }

  const displayedTotal =
    paymentMethod === 'COD' ? codPotentialTotal : subtotal + gst + shippingFee;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-border pb-5">
        <h1 className="text-3xl font-bold tracking-tight text-heading">Checkout</h1>
        <p className="mt-1 text-sm text-muted">
          Enter your shipping details and choose your payment method.
        </p>
      </div>

      <form
        onSubmit={(e) => void handlePlaceOrder(e)}
        noValidate
        className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start"
      >
        {/* LEFT: Shipping Address + Payment Method */}
        <div className="space-y-8 lg:col-span-7">
          {/* Shipping Address */}
          <section className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="text-lg font-bold text-heading">Shipping Address</h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ship-fullName" className="block text-sm font-medium text-body">
                  Full Name
                </label>
                <input
                  id="ship-fullName"
                  type="text"
                  value={address.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Aarav Sharma"
                  className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-heading placeholder-muted focus:border-brand focus:outline-none"
                />
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs text-brand-soft">{fieldErrors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="ship-phone" className="block text-sm font-medium text-body">
                  Phone Number (10 digits)
                </label>
                <input
                  id="ship-phone"
                  type="tel"
                  inputMode="numeric"
                  value={address.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="9876543210"
                  className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-heading placeholder-muted focus:border-brand focus:outline-none"
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-brand-soft">{fieldErrors.phone}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="ship-line1" className="block text-sm font-medium text-body">
                  Address Line 1
                </label>
                <input
                  id="ship-line1"
                  type="text"
                  value={address.line1}
                  onChange={(e) => updateField('line1', e.target.value)}
                  placeholder="House/Flat No., Building, Street"
                  className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-heading placeholder-muted focus:border-brand focus:outline-none"
                />
                {fieldErrors.line1 && (
                  <p className="mt-1 text-xs text-brand-soft">{fieldErrors.line1}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="ship-line2" className="block text-sm font-medium text-body">
                  Address Line 2 <span className="text-xs text-muted">(optional)</span>
                </label>
                <input
                  id="ship-line2"
                  type="text"
                  value={address.line2 ?? ''}
                  onChange={(e) => updateField('line2', e.target.value)}
                  placeholder="Landmark, Area"
                  className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-heading placeholder-muted focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ship-city" className="block text-sm font-medium text-body">
                  City
                </label>
                <input
                  id="ship-city"
                  type="text"
                  value={address.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="Mumbai"
                  className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-heading placeholder-muted focus:border-brand focus:outline-none"
                />
                {fieldErrors.city && (
                  <p className="mt-1 text-xs text-brand-soft">{fieldErrors.city}</p>
                )}
              </div>

              <div>
                <label htmlFor="ship-state" className="block text-sm font-medium text-body">
                  State
                </label>
                <select
                  id="ship-state"
                  value={address.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-heading focus:border-brand focus:outline-none"
                >
                  <option value="">Select state...</option>
                  {INDIAN_STATES.map((stateName) => (
                    <option key={stateName} value={stateName}>
                      {stateName}
                    </option>
                  ))}
                </select>
                {fieldErrors.state && (
                  <p className="mt-1 text-xs text-brand-soft">{fieldErrors.state}</p>
                )}
              </div>

              <div>
                <label htmlFor="ship-pincode" className="block text-sm font-medium text-body">
                  Pincode (6 digits)
                </label>
                <input
                  id="ship-pincode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) =>
                    updateField('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="400001"
                  className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-heading placeholder-muted focus:border-brand focus:outline-none"
                />
                {fieldErrors.pincode && (
                  <p className="mt-1 text-xs text-brand-soft">{fieldErrors.pincode}</p>
                )}
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="text-lg font-bold text-heading">Payment Method</h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {/* UPI / QR */}
              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`flex flex-col items-start rounded-xl border p-5 text-left transition cursor-pointer ${
                  paymentMethod === 'UPI'
                    ? 'border-brand bg-brand/10 shadow-brand-glow'
                    : 'border-border bg-canvas hover:border-brand/60'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-brand">
                    <QrCode className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
                    No extra fee
                  </span>
                </div>
                <span className="mt-4 text-base font-bold text-heading">UPI / QR</span>
                <span className="mt-1 text-xs text-muted">
                  Pay instantly via QR or UPI app and submit your 12-digit UTR.
                </span>
              </button>

              {/* Cash on Delivery */}
              <button
                type="button"
                disabled={configLoading || !codAllowed}
                onClick={() => setPaymentMethod('COD')}
                className={`flex flex-col items-start rounded-xl border p-5 text-left transition ${
                  !codAllowed || configLoading
                    ? 'border-border bg-canvas opacity-60 cursor-not-allowed'
                    : paymentMethod === 'COD'
                      ? 'border-brand bg-brand/10 shadow-brand-glow cursor-pointer'
                      : 'border-border bg-canvas hover:border-brand/60 cursor-pointer'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-accent">
                    <Banknote className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
                    {configLoading
                      ? 'Checking...'
                      : codFee > 0
                        ? `+${formatINR(codFee)} fee`
                        : 'No extra fee'}
                  </span>
                </div>
                <span className="mt-4 text-base font-bold text-heading">Cash on Delivery</span>
                <span className="mt-1 text-xs text-muted">
                  {config && !codAllowed
                    ? config.codEnabled
                      ? `COD is available up to ${formatINR(config.codMaxAmount)}. Please pay by UPI.`
                      : 'Cash on Delivery is currently unavailable. Please pay by UPI.'
                    : 'Pay in cash when your components arrive at your doorstep.'}
                </span>
              </button>
            </div>
          </section>
        </div>

        {/* RIGHT: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-border bg-surface p-6">
            <h2 className="text-lg font-bold text-heading">Order Summary</h2>

            <ul className="mt-4 divide-y divide-border">
              {items.map((item) => (
                <li key={item.productId} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-heading">{item.name}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      Qty: {item.quantity} &times; {formatINR(item.price)}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-accent">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between text-muted">
                <dt>Subtotal</dt>
                <dd className="font-medium text-heading">{formatINR(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between text-muted">
                <dt>GST (18%)</dt>
                <dd className="font-medium text-heading">{formatINR(gst)}</dd>
              </div>
              <div className="flex items-center justify-between text-muted">
                <dt>Shipping</dt>
                <dd className="font-medium text-heading">
                  {shippingFee === 0 ? 'Free' : formatINR(shippingFee)}
                </dd>
              </div>
              {paymentMethod === 'COD' && (
                <div className="flex items-center justify-between text-muted">
                  <dt>COD Fee</dt>
                  <dd className="font-medium text-heading">{formatINR(codFee)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold">
                <dt className="text-heading">Total</dt>
                <dd className="text-xl text-accent">{formatINR(displayedTotal)}</dd>
              </div>
            </dl>

            {submitError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-brand/50 bg-brand/15 px-3.5 py-2.5 text-sm font-medium text-brand-soft"
              >
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-heading shadow-lg shadow-brand/25 transition hover:bg-brand-hover disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
