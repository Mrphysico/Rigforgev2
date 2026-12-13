import type { OrderStatus } from '../types/order.ts';

interface StatusBadgeMeta {
  label: string;
  className: string;
}

const ORDER_STATUS_META: Record<OrderStatus, StatusBadgeMeta> = {
  awaiting_payment: {
    label: 'Payment awaiting',
    className: 'border-accent/40 bg-accent/10 text-accent',
  },
  payment_submitted: {
    label: 'Pending verification',
    className: 'border-accent/40 bg-accent/10 text-accent',
  },
  payment_verified: {
    label: 'Payment verified',
    className: 'border-accent/50 bg-accent/15 text-accent',
  },
  cod_placed: {
    label: 'COD placed',
    className: 'border-accent/40 bg-accent/10 text-accent',
  },
  cod_confirmed: {
    label: 'COD confirmed',
    className: 'border-accent/50 bg-accent/15 text-accent',
  },
  packed: {
    label: 'Packed',
    className: 'border-border bg-surface-elevated text-heading',
  },
  shipped: {
    label: 'Shipped',
    className: 'border-accent/50 bg-accent/15 text-accent',
  },
  delivered: {
    label: 'Delivered',
    className: 'border-accent/60 bg-accent/20 text-accent',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'border-brand/50 bg-brand/15 text-brand-soft',
  },
};

export function getOrderStatusMeta(status: OrderStatus): StatusBadgeMeta {
  return (
    ORDER_STATUS_META[status] ?? {
      label: status,
      className: 'border-border bg-surface-elevated text-muted',
    }
  );
}
