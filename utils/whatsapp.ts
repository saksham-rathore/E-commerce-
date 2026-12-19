import { BagItem, Product, ProductColor, ShippingAddress } from '@/types/store';
import { formatCurrency, formatCurrencyExact } from '@/utils/format';
import { STANDARD_DELIVERY_DAYS, STANDARD_SHIPPING_FEE } from '@/utils/bagTotals';
import { originalPriceForSize, priceForSize } from '@/utils/pricing';
import { imageForColor } from '@/utils/productVariants';

export const SELLER_WHATSAPP_NUMBER = '917999331647';
const chatLink = (message: string) =>
  `https://wa.me/${SELLER_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

function currentOrigin(): string {
  if (typeof window === 'undefined') return '';
  const origin = window.location?.origin || '';
  return /^https?:\/\//i.test(origin) ? origin : '';
}

function absoluteMediaUrl(uri: string, origin: string): string {
  if (!uri) return '';
  if (/^https?:\/\//i.test(uri)) return uri;
  if (uri.startsWith('/') && origin) return `${origin}${uri}`;
  return uri;
}

export function productWhatsAppMessage(
  product: Product,
  size: string,
  color: ProductColor,
  origin = currentOrigin()
) {
  const itemPrice = priceForSize(product, size);
  const delivery = product.deliveryCharge ?? STANDARD_SHIPPING_FEE;
  const regularPrice = originalPriceForSize(product, size);
  const photo = absoluteMediaUrl(imageForColor(product, color.name), origin);
  const productLink = origin ? `${origin}/product/${product.id}` : '';

  return [
    '*New Order Enquiry — SS Clothing*',
    '',
    `• Product: ${product.name}`,
    `• Category: ${product.department || 'Girls'} · ${product.category}`,
    `• Colour: ${color.name}`,
    `• Size: ${size}`,
    `• Fit: ${product.fit}`,
    `• Qty: 1`,
    `• Price (${size}): ${formatCurrency(itemPrice)}`,
    ...(regularPrice == null ? [] : [`• Regular Price: ${formatCurrency(regularPrice)}`]),
    `• Delivery: ${delivery === 0 ? 'Free' : formatCurrency(delivery)} (within ${product.deliveryDays ?? STANDARD_DELIVERY_DAYS} days)`,
    `• Estimated Total: ${formatCurrency(itemPrice + delivery)}`,
    `• Product ID: ${product.id}`,
    ...(photo ? [`• Photo: ${photo}`] : []),
    ...(productLink ? [`• Product Link: ${productLink}`] : []),
    '',
    'Please confirm availability and payment details.',
  ].join('\n');
}

export function productWhatsAppUrl(product: Product, size: string, color: ProductColor) {
  return chatLink(productWhatsAppMessage(product, size, color));
}

export function bagWhatsAppMessage(
  items: BagItem[],
  subtotal: number,
  shipping: number,
  total: number,
  origin = currentOrigin(),
  checkout?: { address: ShippingAddress; promoDiscount: number; checkoutDiscount: number; payOnline: boolean }
) {
  const lines = items.flatMap((item, index) => {
    const photo = absoluteMediaUrl(item.image, origin);
    const productLink = origin ? `${origin}/product/${item.productId}` : '';
    const itemDelivery = shipping === 0
      ? 'Free'
      : formatCurrency((item.deliveryCharge ?? STANDARD_SHIPPING_FEE) * item.quantity);
    return [
      `${index + 1}. *${item.name}*`,
      `   • Colour: ${item.color.name} · Size: ${item.size} · Qty: ${item.quantity}`,
      `   • Price: ${formatCurrency(item.price * item.quantity)} · Delivery: ${itemDelivery}`,
      `   • Product ID: ${item.productId}`,
      ...(photo ? [`   • Photo: ${photo}`] : []),
      ...(productLink ? [`   • Link: ${productLink}`] : []),
    ];
  });
  const deliveryDays = items.reduce((longest, item) => Math.max(longest, item.deliveryDays ?? STANDARD_DELIVERY_DAYS), 0);
  const totalItems = items.reduce((count, item) => count + item.quantity, 0);
  const discount = checkout ? checkout.promoDiscount : Math.max(0, subtotal + shipping - total);

  return [
    '*New Bag Order — SS Clothing*',
    '',
    ...lines,
    '',
    '*Order Summary*',
    `• Items: ${totalItems}`,
    `• Subtotal: ${formatCurrencyExact(subtotal)}`,
    ...(discount > 0 ? [`• Discount: -${formatCurrencyExact(discount)}`] : []),
    `• Delivery: ${shipping === 0 ? 'Free' : formatCurrencyExact(shipping)} (within ${deliveryDays} days)`,
    ...(checkout?.checkoutDiscount ? [`• Checkout offer (10%): -${formatCurrencyExact(checkout.checkoutDiscount)}`] : []),
    `• Estimated Total: ${formatCurrencyExact(total)}`,
    ...(checkout ? [`• Payment preference: ${checkout.payOnline ? 'I want to pay online. Please send payment details. (10% offer applied)' : 'Please confirm payment options with me.'}`] : []),
    ...(checkout ? [
      '',
      '*Delivery Address*',
      `• Name: ${checkout.address.fullName}`,
      `• Phone: ${checkout.address.phone}`,
      `• Address: ${checkout.address.street}`,
      `• City: ${checkout.address.city}`,
      `• State: ${checkout.address.state}`,
      `• PIN code: ${checkout.address.postalCode}`,
    ] : []),
    '',
    'Please confirm availability and payment details.',
  ].join('\n');
}

export function bagWhatsAppUrl(items: BagItem[], subtotal: number, shipping: number, total: number, checkout?: { address: ShippingAddress; promoDiscount: number; checkoutDiscount: number; payOnline: boolean }) {
  return chatLink(bagWhatsAppMessage(items, subtotal, shipping, total, currentOrigin(), checkout));
}
