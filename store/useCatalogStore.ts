import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { prefetchImages } from '@/components/StoreImage';
import { PRODUCTS } from '@/data/catalog';
import { apiRequest, hydrateProduct } from '@/lib/api';
import { Product } from '@/types/store';
import { useStore } from '@/store/useStore';

const CACHE_KEY = 'ss-cached-catalog-v1';

interface CatalogState {
  products: Product[];
  sellerProducts: Product[];
  loading: boolean;
  error: string | null;
  refresh: (silent?: boolean) => Promise<void>;
}

let latestRefresh = 0;
let hydratedFromCache = false;
let hydratedFromNetwork = false;

export const useCatalogStore = create<CatalogState>((set, get) => ({
  products: PRODUCTS,
  sellerProducts: [],
  loading: false,
  error: null,
  refresh: async (silent = false) => {
    const request = ++latestRefresh;
    if (!silent) set({ loading: true });

    if (!hydratedFromCache && !hydratedFromNetwork) {
      hydratedFromCache = true;
      void AsyncStorage.getItem(CACHE_KEY).then((raw) => {
        if (!raw || hydratedFromNetwork) return;
        const parsed = JSON.parse(raw) as Product[];
        if (!Array.isArray(parsed) || !parsed.length) return;
        const cached = parsed.map(hydrateProduct);
        useStore.getState().syncBagWithCatalog(cached, true);
        set({ sellerProducts: cached, products: cached });
        prefetchImages(cached.slice(0, 8).map((product) => product.images[0]));
      }).catch(() => {});
    }

    try {
      const response = await apiRequest<{ products: Product[] }>('/products');
      if (request !== latestRefresh) return;
      hydratedFromNetwork = true;
      const sellerProducts = response.products.map(hydrateProduct);
      const products = sellerProducts;
      useStore.getState().syncBagWithCatalog(products, true);
      set({ sellerProducts, products, loading: false, error: null });
      prefetchImages(products.slice(0, 8).map((product) => product.images[0]));
      void AsyncStorage.setItem(CACHE_KEY, JSON.stringify(response.products)).catch(() => {});
    } catch (error) {
      if (request !== latestRefresh) return;
      useStore.getState().syncBagWithCatalog(get().products);
      set({ loading: false, ...(silent ? {} : { error: error instanceof Error ? error.message : 'Could not load seller products.' }) });
    }
  },
}));
