import type { BagItem, PromoCode } from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 1999;
export const STANDARD_SHIPPING_FEE = 99;
export const EXPRESS_SHIPPING_FEE = 99;
export const TAX_RATE = 0;

export function calculateBagTotals(
  bag: BagItem[],
  appliedPromo: PromoCode | null,
  expressShipping: boolean
) {
  const itemCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = bag.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let discount = 0;
  if (appliedPromo && subtotal > 0) {
    if (appliedPromo.type === 'percent') {
      discount = Math.round(subtotal * (appliedPromo.value / 100) * 100) / 100;
    } else if (appliedPromo.type === 'fixed') {
      if (!appliedPromo.minSubtotal || subtotal >= appliedPromo.minSubtotal) {
        discount = Math.min(subtotal, appliedPromo.value);
      }
    }
  }

  const complimentaryShipping = appliedPromo?.type === 'shipping' || subtotal >= FREE_SHIPPING_THRESHOLD;
  // Products share one shipment. Use the highest configured delivery charge once,
  // regardless of the number of products or units in the bag.
  const standardFee = bag.reduce(
    (highest, item) => Math.max(highest, item.deliveryCharge ?? STANDARD_SHIPPING_FEE),
    0
  );
  const shippingFee = subtotal === 0 || complimentaryShipping
    ? 0
    : standardFee + (expressShipping ? EXPRESS_SHIPPING_FEE : 0);

  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * TAX_RATE * 100) / 100;
  const total = Math.max(0, Math.round((taxable + shippingFee + tax) * 100) / 100);
  const freeShippingProgress = Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD);
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    itemCount,
    subtotal,
    discount,
    shippingFee,
    tax,
    total,
    freeShippingProgress,
    amountToFreeShipping,
  };
}
