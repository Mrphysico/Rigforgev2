import nodemailer from 'nodemailer';
import type { SafeUser } from '../middleware/auth.js';
import type { IOrder } from '../models/Order.js';

interface MailPayload {
  to: string;
  subject: string;
  text: string;
}

function formatINRPlain(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

async function sendMailSafe({ to, subject, text }: MailPayload): Promise<void> {
  const smtpPass = process.env.SMTP_PASS?.trim();

  if (!smtpPass) {
    console.log(
      `[Mailer] SMTP_PASS is empty; logging email instead.\nTo: ${to}\nSubject: ${subject}\n\n${text}\n---`,
    );
    return;
  }

  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER?.trim();
  const from = process.env.SMTP_FROM?.trim() || user || 'no-reply@rigforge.in';

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      ...(user ? { auth: { user, pass: smtpPass } } : {}),
    });

    await transporter.sendMail({ from, to, subject, text });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[Mailer] Failed to send email to ${to} (${subject}): ${message}`);
  }
}

function formatOwnerOrderSummary(order: IOrder, customer: SafeUser): string {
  const addr = order.shippingAddress;
  const addressLines = [
    addr.fullName,
    `Phone: ${addr.phone}`,
    addr.line1,
    ...(addr.line2 ? [addr.line2] : []),
    `${addr.city}, ${addr.state} - ${addr.pincode}`,
  ].join('\n');

  const itemsText = order.items
    .map(
      (item) =>
        `- ${item.name} x ${item.quantity} @ ${formatINRPlain(item.price)} = ${formatINRPlain(
          item.price * item.quantity,
        )}`,
    )
    .join('\n');

  const feeLines = [
    `Subtotal: ${formatINRPlain(order.subtotal)}`,
    `GST (18%): ${formatINRPlain(order.gst)}`,
    `Shipping: ${formatINRPlain(order.shippingFee)}`,
    ...(order.codFee > 0 ? [`COD Fee: ${formatINRPlain(order.codFee)}`] : []),
    `Total: ${formatINRPlain(order.total)}`,
  ].join('\n');

  return [
    `Customer:`,
    `Name: ${customer.name}`,
    `Email: ${customer.email}`,
    `Phone: ${customer.phone || addr.phone}`,
    '',
    'Shipping Address:',
    addressLines,
    '',
    'Items:',
    itemsText,
    '',
    feeLines,
  ].join('\n');
}

export async function sendOwnerUtrAlert(order: IOrder, customer: SafeUser): Promise<void> {
  const ownerEmail = process.env.OWNER_EMAIL?.trim();
  if (!ownerEmail) {
    console.warn('[Mailer] OWNER_EMAIL is not configured; skipping owner UTR alert.');
    return;
  }

  const text = [
    `New UPI payment submitted for Order ${order.orderId}`,
    '',
    `Order ID: ${order.orderId}`,
    `UTR Number: ${order.utrNumber ?? 'N/A'}`,
    `Total Amount: ${formatINRPlain(order.total)}`,
    '',
    formatOwnerOrderSummary(order, customer),
    '',
    'Check your UPI app for the payment, then mark it verified.',
  ].join('\n');

  await sendMailSafe({
    to: ownerEmail,
    subject: `[RigForge] UTR Submitted - ${order.orderId}`,
    text,
  });
}

export async function sendCustomerOrderReceived(order: IOrder, customer: SafeUser): Promise<void> {
  const text = [
    `Hi ${customer.name},`,
    '',
    `We received your order ${order.orderId} for a total of ${formatINRPlain(order.total)}.`,
    '',
    `Submitted UTR: ${order.utrNumber ?? 'N/A'}`,
    'Our team will verify your UPI payment shortly and update your order status.',
    '',
    'Thank you for shopping with RigForge.',
  ].join('\n');

  await sendMailSafe({
    to: customer.email,
    subject: `RigForge - We received your order (${order.orderId})`,
    text,
  });
}

export async function sendOwnerCodAlert(order: IOrder, customer: SafeUser): Promise<void> {
  const ownerEmail = process.env.OWNER_EMAIL?.trim();
  if (!ownerEmail) {
    console.warn('[Mailer] OWNER_EMAIL is not configured; skipping owner COD alert.');
    return;
  }

  const text = [
    `New Cash on Delivery order placed: ${order.orderId}`,
    '',
    `Order ID: ${order.orderId}`,
    `Payment Method: Cash on Delivery (COD)`,
    `Total Amount to Collect: ${formatINRPlain(order.total)}`,
    '',
    formatOwnerOrderSummary(order, customer),
    '',
    'COD order: call the customer to confirm before shipping.',
  ].join('\n');

  await sendMailSafe({
    to: ownerEmail,
    subject: `[RigForge] New COD Order - ${order.orderId}`,
    text,
  });
}

export async function sendCustomerCodReceived(order: IOrder, customer: SafeUser): Promise<void> {
  const text = [
    `Hi ${customer.name},`,
    '',
    `Order received, pay on delivery (${order.orderId}).`,
    '',
    `Please keep ${formatINRPlain(order.total)} ready at the time of delivery.`,
    'We may call you to confirm your order before shipping.',
    '',
    'Thank you for shopping with RigForge.',
  ].join('\n');

  await sendMailSafe({
    to: customer.email,
    subject: `RigForge - Order received, pay on delivery (${order.orderId})`,
    text,
  });
}
