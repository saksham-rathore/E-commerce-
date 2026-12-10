import { BagItem, Product, ProductColor } from '@/types/store';
import { formatCurrency } from '@/utils/format';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '@/store/useStore';

export const SELLER_WHATSAPP_NUMBER = '917999331647';
const chatLink = (message: string) =>
  `https://wa.me/${SELLER_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

export function productWhatsAppUrl(product: Product, size: string, color: ProductColor) {
  const delivery = product.price >= FREE_SHIPPING_THRESHOLD ? 0 : product.deliveryCharge ?? STANDARD_SHIPPING_FEE;
  const message = [
    'Hello SS girls collections, I would like to buy:',
    `Product: ${product.name}`,
    `For: ${product.department || 'Girls'} · ${product.category}`,
    `Size: ${size}`,
    `Colour: ${color.name}`,
    `Fit: ${product.fit}`,
    `Details: ${product.description}`,
    `Price: ${formatCurrency(product.price)}`,
    `Delivery: ${delivery === 0 ? 'Free' : formatCurrency(delivery)}`,
    `Total: ${formatCurrency(product.price + delivery)}`,
    `Product ID: ${product.id}`,
    'Returns: Within 3 days of delivery',
    '',
    'Please confirm availability and delivery details.',
  ].join('\n');
  return chatLink(message);
}

export function bagWhatsAppUrl(items: BagItem[], subtotal: number, shipping: number, total: number, express = false) {
  const lines = items.map((item, index) =>
    `${index + 1}. ${item.name} · Size ${item.size} · ${item.color.name} · Qty ${item.quantity} · ${formatCurrency(item.price * item.quantity)} · ID ${item.productId}`
  );
  return chatLink([
    'Hello SS girls collections, I would like to order:',
    ...lines,
    `Subtotal: ${formatCurrency(subtotal)}`,
    `Delivery service: ${express ? 'Express' : 'Standard'}`,
    `Delivery: ${shipping === 0 ? 'Free' : formatCurrency(shipping)}`,
    `Estimated total: ${formatCurrency(total)}`,
    'Returns: Within 3 days of delivery',
    '',
    'Please confirm availability and delivery details.',
  ].join('\n'));
}
