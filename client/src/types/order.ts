export type PaymentMethod = 'UPI' | 'COD';
export type PaymentStatus = 'pending' | 'paid' | 'refunded';

export type OrderStatus =
  | 'awaiting_payment'
  | 'payment_submitted'
  | 'payment_verified'
  | 'cod_placed'
  | 'cod_confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItem {
  product: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  _id: string;
  orderId: string;
  user: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  gst: number;
  shippingFee: number;
  codFee: number;
  total: number;
  status: OrderStatus;
  utrNumber?: string;
  courierName?: string;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderConfig {
  codEnabled: boolean;
  codFee: number;
  codMaxAmount: number;
  shippingFee: number;
}

export interface PaymentInfo {
  upiUri: string;
  upiId: string;
  payeeName: string;
  amount: number;
}

export interface CreateOrderPayload {
  items: Array<{ productId: string; quantity: number }>;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
}

export interface CreateOrderResponse {
  order: Order;
  paymentInfo?: PaymentInfo;
}
