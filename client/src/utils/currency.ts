const inrIntegerFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) {
    return '₹0';
  }

  return Number.isInteger(amount)
    ? inrIntegerFormatter.format(amount)
    : inrDecimalFormatter.format(amount);
}
