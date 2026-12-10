import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { Product } from '@/types/store';

const configured = process.env.EXPO_PUBLIC_API_URL;
const metroHost = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
const host = metroHost?.split(':')[0] || (Platform.OS === 'android' ? '10.0.2.2' : 'localhost');
export const API_BASE = (configured || `http://${host}:4000`).replace(/\/$/, '');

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
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function hydrateProduct(product: Product): Product {
  return { ...product, images: product.images.map(resolveImage) };
}
