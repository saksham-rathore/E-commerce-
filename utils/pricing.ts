import type { Product } from '@/types/store';

// The listed product price is for its first size. The next size adds ₹10;
// each size after that adds another ₹20.
export function sizeSurcharge(product: Product, size: string): number {
  const index = product.sizes.indexOf(size);
  return surchargeForSizeIndex(index);
}

export function surchargeForSizeIndex(index: number): number {
  if (index <= 0) return 0;
  return 10 + (index - 1) * 20;
}

export function priceForSize(product: Product, size: string): number {
  return product.price + sizeSurcharge(product, size);
}
