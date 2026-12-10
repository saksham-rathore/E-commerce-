import * as SecureStore from 'expo-secure-store';
import { apiRequest } from '@/lib/api';
import { Product, ProductCategory, ProductDepartment } from '@/types/store';

const TOKEN_KEY = 'ss-seller-session';

export type SellerProductInput = {
  name: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'All'>;
  department: ProductDepartment;
  price: number;
  deliveryCharge: number;
  description: string;
  fit: string;
  featured: boolean;
  details: string[];
  sizes: string[];
  colors: { name: string; hex: string }[];
  images: string[];
};

export const sellerSession = {
  token: () => SecureStore.getItemAsync(TOKEN_KEY),
  save: (token: string) => SecureStore.setItemAsync(TOKEN_KEY, token),
  clear: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};

export async function registerSeller(email: string, password: string, setupKey: string) {
  return apiRequest<{ token: string; email: string }>('/seller/register', { method: 'POST', data: { email, password, setupKey } });
}
export async function loginSeller(email: string, password: string) {
  return apiRequest<{ token: string; email: string }>('/seller/login', { method: 'POST', data: { email, password } });
}
export async function uploadSellerImage(base64: string, token: string) {
  return apiRequest<{ url: string }>('/seller/images', { method: 'POST', token, data: { base64, mime: 'image/jpeg' } });
}
export async function saveSellerProduct(input: SellerProductInput, token: string, id?: string) {
  return apiRequest<{ product: Product }>(id ? `/seller/products/${id}` : '/seller/products', { method: id ? 'PUT' : 'POST', token, data: input });
}
export async function deleteSellerProduct(id: string, token: string) {
  return apiRequest<{ ok: boolean }>(`/seller/products/${id}`, { method: 'DELETE', token });
}
