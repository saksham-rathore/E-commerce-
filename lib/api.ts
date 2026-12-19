import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { CATEGORIES } from '@/data/catalog';
import { Product, ProductCategory } from '@/types/store';
import { resolveApiBase } from '@/utils/apiBase';

const metroHost = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
export const API_BASE = resolveApiBase({
  platform: Platform.OS,
  configured: process.env.EXPO_PUBLIC_API_URL,
  browserHostname: Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.hostname : undefined,
  browserOrigin: Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : undefined,
  metroHost,
});

export function resolveImage(path: string) {
  return path.startsWith('/uploads/') ? API_BASE + path : path;
}

export async function apiRequest<T>(path: string, options: { method?: string; token?: string; data?: unknown } = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(API_BASE + path, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.data === undefined ? undefined : JSON.stringify(options.data),
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || `Server error ${response.status}`);
    return result as T;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw new Error('The server did not respond. Check the API connection.');
    if (error instanceof Error && /Failed to fetch|Network request failed|Load failed/i.test(error.message)) {
      throw new Error('Could not reach the store server. Check the connection and try again.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

const validCategories = new Set<string>(CATEGORIES.filter((item) => item !== 'All'));
const legacyCategoryMap: Record<string, Exclude<ProductCategory, 'All'>> = {
  Outerwear: 'Western wear',
  Hoodies: 'Western wear',
  Knitwear: 'Womens wear',
  Trousers: 'Jeans',
  'Bottom wear': 'Jeans',
  jeans: 'Jeans',
  Tees: 'Top & T-shirt',
  Accessories: 'Western wear',
};

export function normalizeCategory(category: string, department?: string): Exclude<ProductCategory, 'All'> {
  if (validCategories.has(category)) return category as Exclude<ProductCategory, 'All'>;
  if (department === 'Kids' && category === 'Knitwear') return 'Kids wear';
  if (department === 'Men' && category === 'Tees') return 'Mens wear';
  return legacyCategoryMap[category] ?? 'Western wear';
}

export function hydrateProduct(product: Product): Product {
  return {
    ...product,
    category: normalizeCategory(product.category, product.department),
    images: product.images.map(resolveImage),
  };
}