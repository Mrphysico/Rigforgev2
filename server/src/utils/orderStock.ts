import type mongoose from 'mongoose';
import { Product } from '../models/Product.js';

export interface StockAdjustmentItem {
  product: mongoose.Types.ObjectId | string;
  quantity: number;
}

export async function restoreOrderStock(items: StockAdjustmentItem[]): Promise<void> {
  if (items.length === 0) {
    return;
  }

  await Promise.all(
    items.map((item) =>
      Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }),
    ),
  );
}
