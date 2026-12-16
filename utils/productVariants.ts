import type { Product } from '../types/store';

export function imageIndexForColor(product: Pick<Product, 'colors' | 'images'>, colorName: string) {
  const colorIndex = product.colors.findIndex((color) => color.name === colorName);
  return Math.min(Math.max(colorIndex, 0), product.images.length - 1);
}

export function imageForColor(product: Pick<Product, 'colors' | 'images'>, colorName: string) {
  return product.images[imageIndexForColor(product, colorName)];
}

export function colorForImageIndex(product: Pick<Product, 'colors' | 'images'>, imageIndex: number) {
  return product.images.length >= product.colors.length
    ? product.colors[imageIndex]?.name
    : undefined;
}

export function sizesForColor(product: Pick<Product, 'sizes' | 'colors'>, colorName: string): string[] {
  const color = product.colors.find((option) => option.name === colorName);
  return color?.sizes?.length ? color.sizes : product.sizes;
}

export function isSizeSoldOut(product: Pick<Product, 'colors'>, colorName: string, size: string): boolean {
  const color = product.colors.find((option) => option.name === colorName);
  return Boolean(color?.soldOutSizes?.includes(size));
}

export function availableSizesForColor(product: Pick<Product, 'sizes' | 'colors'>, colorName: string): string[] {
  const color = product.colors.find((option) => option.name === colorName);
  const sizes = color?.sizes?.length ? color.sizes : product.sizes;
  const soldOut = new Set(color?.soldOutSizes || []);
  return sizes.filter((size) => !soldOut.has(size));
}

export function firstAvailableSizeForColor(product: Pick<Product, 'sizes' | 'colors'>, colorName: string): string | undefined {
  return availableSizesForColor(product, colorName)[0];
}

export function isColorSoldOut(product: Pick<Product, 'sizes' | 'colors'>, colorName: string): boolean {
  return availableSizesForColor(product, colorName).length === 0;
}

export function isProductSoldOut(product: Pick<Product, 'sizes' | 'colors'>): boolean {
  return product.colors.length > 0 && product.colors.every((color) => isColorSoldOut(product, color.name));
}

export function firstAvailableColorName(product: Pick<Product, 'sizes' | 'colors'>): string {
  return product.colors.find((color) => !isColorSoldOut(product, color.name))?.name ?? product.colors[0]?.name ?? '';
}
