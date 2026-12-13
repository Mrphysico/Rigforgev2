import mongoose from 'mongoose';
import { Order } from '../models/Order.js';
import { restoreOrderStock } from '../utils/orderStock.js';

const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
const PAYMENT_TIMEOUT_MS = 30 * 60 * 1000;

export async function cancelExpiredOrders(): Promise<number> {
  if (mongoose.connection.readyState !== 1) {
    return 0;
  }

  const cutoff = new Date(Date.now() - PAYMENT_TIMEOUT_MS);
  const expiredCandidates = await Order.find(
    { paymentMethod: 'UPI', status: 'awaiting_payment', createdAt: { $lt: cutoff } },
    { _id: 1 },
  ).lean();

  let cancelledCount = 0;

  for (const candidate of expiredCandidates) {
    const cancelled = await Order.findOneAndUpdate(
      { _id: candidate._id, paymentMethod: 'UPI', status: 'awaiting_payment' },
      { $set: { status: 'cancelled' } },
      { new: true },
    );

    if (cancelled) {
      await restoreOrderStock(cancelled.items);
      cancelledCount += 1;
    }
  }

  if (cancelledCount > 0) {
    console.log(`[Cleanup] Cancelled ${cancelledCount} expired awaiting_payment UPI order(s).`);
  }

  return cancelledCount;
}

export function startOrderCleanupJob(): NodeJS.Timeout {
  const timer = setInterval(() => {
    cancelExpiredOrders().catch((err) => {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[Cleanup] Order cleanup error: ${message}`);
    });
  }, CLEANUP_INTERVAL_MS);

  timer.unref();
  return timer;
}
