import { useEffect, useState, type FormEvent } from 'react';
import { Check, Clock, Copy, ExternalLink, Loader2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { submitOrderPayment } from '../../api/orders.ts';
import type { Order, PaymentInfo } from '../../types/order.ts';
import { formatINR } from '../../utils/currency.ts';

const UTR_REGEX = /^\d{12}$/;
const THIRTY_MINUTES_MS = 30 * 60 * 1000;

interface UpiPaymentStepProps {
  order: Order;
  paymentInfo: PaymentInfo;
  onSuccess: (updatedOrder: Order) => void;
}

function getInitialSecondsRemaining(createdAt?: string): number {
  const createdMs = createdAt ? new Date(createdAt).getTime() : NaN;
  const deadlineMs = Number.isFinite(createdMs)
    ? createdMs + THIRTY_MINUTES_MS
    : Date.now() + THIRTY_MINUTES_MS;
  return Math.max(0, Math.floor((deadlineMs - Date.now()) / 1000));
}

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function UpiPaymentStep({ order, paymentInfo, onSuccess }: UpiPaymentStepProps) {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    getInitialSecondsRemaining(order.createdAt),
  );
  const [copied, setCopied] = useState(false);
  const [utr, setUtr] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCopyUpi = async () => {
    if (!paymentInfo.upiId) {
      return;
    }

    try {
      await navigator.clipboard.writeText(paymentInfo.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Unable to copy automatically. Please copy the UPI ID manually.');
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const trimmedUtr = utr.trim();
    if (!UTR_REGEX.test(trimmedUtr)) {
      setError('Please enter a valid 12-digit UTR / transaction reference number.');
      return;
    }

    setSubmitting(true);
    try {
      const updatedOrder = await submitOrderPayment(order.orderId, trimmedUtr);
      onSuccess(updatedOrder);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit payment UTR');
    } finally {
      setSubmitting(false);
    }
  };

  const isExpired = secondsLeft <= 0;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
          <div>
            <span className="inline-block rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
              Step 2 of 2 — UPI Payment
            </span>
            <h1 className="mt-3 text-2xl font-bold text-heading">Complete Your Payment</h1>
            <p className="mt-1 text-sm text-muted">
              Order ID: <span className="font-mono font-semibold text-heading">{order.orderId}</span>
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Amount to Pay</p>
            <p className="mt-0.5 text-3xl font-extrabold text-accent">
              {formatINR(order.total)}
            </p>
          </div>
        </div>

        {/* Countdown timer */}
        <div
          className={`mt-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            isExpired
              ? 'border-brand/50 bg-brand/15 text-brand-soft'
              : 'border-accent/30 bg-accent/10 text-accent'
          }`}
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <Clock className="h-4 w-4" />
            {isExpired
              ? 'Payment window expired. Stock reservation may have been released.'
              : 'Complete payment & submit UTR before the reservation expires'}
          </span>
          <span className="font-mono text-base font-bold">{formatCountdown(secondsLeft)}</span>
        </div>

        {/* QR Code + UPI actions */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 sm:items-center">
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-canvas p-5">
            <div className="rounded-xl bg-white p-3">
              <QRCodeSVG value={paymentInfo.upiUri} size={184} level="M" />
            </div>
            <p className="mt-3 text-center text-xs text-muted">
              Scan with GPay, PhonePe, Paytm, or any UPI app
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-canvas p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">Payee Name</p>
              <p className="mt-1 text-sm font-semibold text-heading">{paymentInfo.payeeName}</p>

              <p className="mt-3 text-xs font-medium uppercase tracking-wider text-muted">UPI ID</p>
              <p className="mt-1 break-all font-mono text-sm font-semibold text-accent">
                {paymentInfo.upiId || 'Configured in server/.env'}
              </p>

              <button
                type="button"
                onClick={() => void handleCopyUpi()}
                disabled={!paymentInfo.upiId}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-heading transition hover:border-brand hover:text-brand disabled:opacity-50 cursor-pointer"
              >
                {copied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy UPI ID'}
              </button>
            </div>

            <a
              href={paymentInfo.upiUri}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-accent/50 bg-accent/10 px-4 py-2.5 text-sm font-semibold text-accent transition hover:bg-accent/20"
            >
              <ExternalLink className="h-4 w-4" />
              Pay with UPI app
            </a>
          </div>
        </div>

        {/* UTR form */}
        <form onSubmit={(e) => void handleSubmit(e)} className="mt-8 border-t border-border pt-6">
          <label htmlFor="utr-input" className="block text-sm font-semibold text-heading">
            Enter 12-Digit UTR / Reference Number
          </label>
          <p className="mt-1 text-xs text-muted">
            After completing the payment in your UPI app, paste the 12-digit UTR number below.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-3 rounded-lg border border-brand/50 bg-brand/15 px-3.5 py-2.5 text-sm font-medium text-brand-soft"
            >
              {error}
            </div>
          )}

          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              id="utr-input"
              type="text"
              inputMode="numeric"
              maxLength={12}
              value={utr}
              onChange={(e) => setUtr(e.target.value.replace(/\D/g, '').slice(0, 12))}
              placeholder="e.g. 432198765432"
              className="flex-1 rounded-lg border border-border bg-canvas px-3.5 py-2.5 font-mono text-sm tracking-wider text-heading placeholder-muted focus:border-brand focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting || isExpired}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-heading shadow-lg shadow-brand/20 transition hover:bg-brand-hover disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Submitting...' : 'Submit UTR'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
