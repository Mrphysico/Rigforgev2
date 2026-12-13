import { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useCartStore } from '../../store/cartStore.ts';

export default function CartToast() {
  const toastMessage = useCartStore((state) => state.toastMessage);
  const toastKey = useCartStore((state) => state.toastKey);
  const dismissToast = useCartStore((state) => state.dismissToast);
  const openCart = useCartStore((state) => state.openCart);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timer = setTimeout(() => {
      dismissToast();
    }, 3500);

    return () => clearTimeout(timer);
  }, [toastMessage, toastKey, dismissToast]);

  if (!toastMessage) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-brand/50 bg-surface px-4 py-3 shadow-brand-glow"
    >
      <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-heading">Added to cart</p>
        <p className="truncate text-xs text-muted">{toastMessage}</p>
      </div>

      <button
        type="button"
        onClick={() => {
          dismissToast();
          openCart();
        }}
        className="shrink-0 text-xs font-bold text-accent hover:text-accent-hover underline underline-offset-2 cursor-pointer"
      >
        View cart
      </button>

      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="rounded p-0.5 text-muted hover:text-heading cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
