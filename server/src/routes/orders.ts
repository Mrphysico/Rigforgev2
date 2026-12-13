import { Router, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { sendCustomerOrderReceived, sendOwnerUtrAlert } from '../config/mailer.js';
import { authenticateToken } from '../middleware/auth.js';
import { type IShippingAddress, Order, generateOrderId } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { type StockAdjustmentItem, restoreOrderStock } from '../utils/orderStock.js';

const router = Router();

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^[1-9]\d{5}$/;
const UTR_REGEX = /^\d{12}$/;

const createOrderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many order attempts. Please try again in 15 minutes.' },
});

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many payment submissions. Please try again in 15 minutes.' },
});

function validateShippingAddress(raw: unknown): {
  address?: IShippingAddress;
  error?: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { error: 'Shipping address is required' };
  }

  const input = raw as Record<string, unknown>;
  const fullName = typeof input.fullName === 'string' ? input.fullName.trim() : '';
  const phone = typeof input.phone === 'string' ? input.phone.trim().replace(/[\s-]/g, '') : '';
  const line1 = typeof input.line1 === 'string' ? input.line1.trim() : '';
  const line2 =
    typeof input.line2 === 'string' && input.line2.trim() !== '' ? input.line2.trim() : undefined;
  const city = typeof input.city === 'string' ? input.city.trim() : '';
  const state = typeof input.state === 'string' ? input.state.trim() : '';
  const pincode = typeof input.pincode === 'string' ? input.pincode.trim() : '';

  if (fullName.length < 2) {
    return { error: 'Full name must be at least 2 characters' };
  }
  if (!INDIAN_PHONE_REGEX.test(phone)) {
    return { error: 'Please enter a valid 10-digit Indian phone number' };
  }
  if (line1.length < 3) {
    return { error: 'Address line 1 is required' };
  }
  if (city.length < 2) {
    return { error: 'City is required' };
  }
  if (state.length < 2) {
    return { error: 'State is required' };
  }
  if (!PINCODE_REGEX.test(pincode)) {
    return { error: 'Please enter a valid 6-digit pincode' };
  }

  return {
    address: {
      fullName,
      phone,
      line1,
      ...(line2 ? { line2 } : {}),
      city,
      state,
      pincode,
    },
  };
}

function buildPaymentInfo(orderId: string, amount: number) {
  const upiId = process.env.UPI_ID?.trim() || '';
  const payeeName = process.env.UPI_PAYEE_NAME?.trim() || 'RigForge';
  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
    payeeName,
  )}&am=${amount}&cu=INR&tn=${encodeURIComponent(orderId)}`;

  return {
    upiUri,
    upiId,
    payeeName,
    amount,
  };
}

router.use(authenticateToken);

router.post('/', createOrderLimiter, async (req: Request, res: Response) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is not connected' });
  }

  const body = req.body as Record<string, unknown>;
  const rawItems = body.items;

  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one item' });
  }

  const mergedQuantities = new Map<string, number>();
  for (const rawItem of rawItems) {
    if (!rawItem || typeof rawItem !== 'object') {
      return res.status(400).json({ error: 'Invalid order item format' });
    }

    const { productId, quantity } = rawItem as Record<string, unknown>;
    if (typeof productId !== 'string' || !mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: 'Invalid productId in order items' });
    }

    if (
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 10
    ) {
      return res.status(400).json({ error: 'Item quantity must be a whole number from 1 to 10' });
    }

    const nextQty = (mergedQuantities.get(productId) ?? 0) + quantity;
    if (nextQty > 10) {
      return res.status(400).json({ error: 'Maximum quantity per product is 10' });
    }
    mergedQuantities.set(productId, nextQty);
  }

  const { address, error: addressError } = validateShippingAddress(body.shippingAddress);
  if (addressError || !address) {
    return res.status(400).json({ error: addressError ?? 'Invalid shipping address' });
  }

  const productIds = Array.from(mergedQuantities.keys());
  const dbProducts = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

  for (const productId of productIds) {
    const product = productMap.get(productId);
    if (!product || !product.isActive) {
      return res.status(400).json({
        error: product
          ? `Product "${product.name}" is currently unavailable`
          : 'One or more requested products were not found',
      });
    }
  }

  // Atomically decrement stock item by item, rolling back if any fails
  const decrementedItems: StockAdjustmentItem[] = [];
  const orderItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    price: number;
    quantity: number;
  }[] = [];

  for (const [productId, quantity] of mergedQuantities.entries()) {
    const product = productMap.get(productId)!;
    const updatedProduct = await Product.findOneAndUpdate(
      { _id: product._id, isActive: true, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { new: true },
    );

    if (!updatedProduct) {
      await restoreOrderStock(decrementedItems);
      return res.status(409).json({
        error: `Insufficient stock for ${product.name}`,
      });
    }

    decrementedItems.push({ product: product._id, quantity });
    orderItems.push({
      product: product._id,
      name: updatedProduct.name,
      price: updatedProduct.price,
      quantity,
    });
  }

  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gst = Math.round(subtotal * 0.18);
  const rawShippingFee = Number(process.env.SHIPPING_FEE);
  const shippingFee =
    Number.isFinite(rawShippingFee) && rawShippingFee >= 0 ? rawShippingFee : 0;
  const total = subtotal + gst + shippingFee;

  try {
    const order = await Order.create({
      orderId: generateOrderId(),
      user: new mongoose.Types.ObjectId(req.user!.id),
      items: orderItems,
      shippingAddress: address,
      subtotal,
      gst,
      shippingFee,
      total,
      status: 'awaiting_payment',
    });

    return res.status(201).json({
      order,
      paymentInfo: buildPaymentInfo(order.orderId, order.total),
    });
  } catch (err) {
    await restoreOrderStock(decrementedItems);
    throw err;
  }
});

router.post('/:orderId/payment', paymentLimiter, async (req: Request, res: Response) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is not connected' });
  }

  const orderId = String(req.params.orderId).trim();
  const order = await Order.findOne({ orderId });

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (order.user.toString() !== req.user!.id) {
    return res.status(403).json({ error: 'You do not have permission to access this order' });
  }

  if (order.status !== 'awaiting_payment') {
    return res.status(400).json({
      error: 'Payment can only be submitted for orders awaiting payment',
    });
  }

  const { utrNumber: rawUtr } = req.body as Record<string, unknown>;
  const utrNumber = typeof rawUtr === 'string' ? rawUtr.trim() : '';

  if (!UTR_REGEX.test(utrNumber)) {
    return res.status(400).json({ error: 'UTR number must be exactly 12 digits' });
  }

  const existingUtrOrder = await Order.findOne({ utrNumber, _id: { $ne: order._id } });
  if (existingUtrOrder) {
    return res.status(409).json({ error: 'This UTR number has already been used for another order' });
  }

  try {
    const updatedOrder = await Order.findOneAndUpdate(
      { _id: order._id, user: req.user!.id, status: 'awaiting_payment' },
      { $set: { utrNumber, status: 'payment_submitted' } },
      { new: true },
    );

    if (!updatedOrder) {
      return res.status(400).json({
        error: 'Payment can only be submitted for orders awaiting payment',
      });
    }

    await sendOwnerUtrAlert(updatedOrder, req.user!);
    await sendCustomerOrderReceived(updatedOrder, req.user!);

    return res.json({ order: updatedOrder });
  } catch (err) {
    if (
      err &&
      typeof err === 'object' &&
      'code' in err &&
      (err as { code?: number }).code === 11000
    ) {
      return res
        .status(409)
        .json({ error: 'This UTR number has already been used for another order' });
    }
    throw err;
  }
});

router.get('/', async (req: Request, res: Response) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is not connected' });
  }

  const orders = await Order.find({ user: req.user!.id }).sort({ createdAt: -1 }).lean();
  return res.json({ orders });
});

router.get('/:orderId', async (req: Request, res: Response) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is not connected' });
  }

  const orderId = String(req.params.orderId).trim();
  const order = await Order.findOne({ orderId }).lean();

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (order.user.toString() !== req.user!.id) {
    return res.status(403).json({ error: 'You do not have permission to access this order' });
  }

  return res.json({ order });
});

router.post('/:orderId/cancel', async (req: Request, res: Response) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is not connected' });
  }

  const orderId = String(req.params.orderId).trim();
  const order = await Order.findOne({ orderId });

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (order.user.toString() !== req.user!.id) {
    return res.status(403).json({ error: 'You do not have permission to access this order' });
  }

  const cancelledOrder = await Order.findOneAndUpdate(
    { _id: order._id, user: req.user!.id, status: 'awaiting_payment' },
    { $set: { status: 'cancelled' } },
    { new: true },
  );

  if (!cancelledOrder) {
    return res.status(400).json({ error: 'Only orders awaiting payment can be cancelled' });
  }

  await restoreOrderStock(cancelledOrder.items);
  return res.json({ order: cancelledOrder });
});

export default router;
