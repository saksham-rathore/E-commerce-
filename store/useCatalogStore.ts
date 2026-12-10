import { create } from 'zustand';
import { PRODUCTS } from '@/data/catalog';
import { apiRequest, hydrateProduct } from '@/lib/api';
import { Product } from '@/types/store';

interface CatalogState {
  products: Product[];
  sellerProducts: Product[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export const useCatalogStore = create<CatalogState>((set) => ({
  products: PRODUCTS,
  sellerProducts: [],
  loading: false,
  error: null,
  refresh: async () => {
    set({ loading: true });
    try {
      const response = await apiRequest<{ products: Product[] }>('/products');
      const sellerProducts = response.products.map(hydrateProduct);
      set({ sellerProducts, products: [...sellerProducts, ...PRODUCTS], loading: false, error: null });
    } catch (error) {
      set({ loading: false, error: error instanceof Error ? error.message : 'Could not load seller products.' });
    }
  },
}));
