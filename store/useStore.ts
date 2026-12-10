import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_ADDRESSES, PROMO_CODES } from '@/data/catalog';
import { formatCurrency } from '@/utils/format';
import {
  BagItem,
  OrderRecord,
  PaymentMethodType,
  Product,
  ProductColor,
  PromoCode,
  ShippingAddress,
} from '@/types/store';

export const FREE_SHIPPING_THRESHOLD = 1999;
export const STANDARD_SHIPPING_FEE = 99;
export const EXPRESS_SHIPPING_FEE = 99;
export const TAX_RATE = 0;

interface StoreState {
  bag: BagItem[];
  wishlist: string[];
  recentlyViewed: string[];
  appliedPromo: PromoCode | null;
  expressShipping: boolean;
  addresses: ShippingAddress[];
  selectedAddressId: string;
  orders: OrderRecord[];

  addToBag: (product: Product, size: string, color: ProductColor, quantity?: number) => void;
  removeFromBag: (key: string) => void;
  updateQuantity: (key: string, delta: number) => void;
  clearBag: () => void;

  toggleWishlist: (productId: string) => void;
  recordView: (productId: string) => void;

  applyPromoCode: (rawCode: string) => { ok: boolean; message: string };
  removePromoCode: () => void;
  setExpressShipping: (express: boolean) => void;

  selectAddress: (id: string) => void;
  addAddress: (address: Omit<ShippingAddress, 'id'>) => ShippingAddress;

  placeOrder: (paymentMethod: PaymentMethodType, paymentLabel: string) => OrderRecord;
}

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

  let shippingFee = 0;
  if (subtotal > 0) {
    if (expressShipping) {
      shippingFee = appliedPromo?.type === 'shipping' || subtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : bag.reduce((sum, item) => sum + (item.deliveryCharge ?? STANDARD_SHIPPING_FEE) * item.quantity, 0) + EXPRESS_SHIPPING_FEE;
    } else if (appliedPromo?.type === 'shipping' || subtotal >= FREE_SHIPPING_THRESHOLD) {
      shippingFee = 0;
    } else {
      shippingFee = bag.reduce((sum, item) => sum + (item.deliveryCharge ?? STANDARD_SHIPPING_FEE) * item.quantity, 0);
    }
  }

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

// Drop a minimum-spend promo when the bag no longer qualifies.
const keepPromoIfEligible = (bag: BagItem[], promo: PromoCode | null): PromoCode | null => {
  if (!promo?.minSubtotal) return promo;
  const subtotal = bag.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return subtotal >= promo.minSubtotal ? promo : null;
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      bag: [],
      wishlist: [],
      recentlyViewed: [],
      appliedPromo: null,
      expressShipping: false,
      addresses: DEFAULT_ADDRESSES,
      selectedAddressId: '',
      orders: [],

      addToBag: (product, size, color, quantity = 1) => {
        const key = `${product.id}__${size}__${color.name}`;
        set((state) => {
          const existing = state.bag.find((item) => item.key === key);
          if (existing) {
            return {
              bag: state.bag.map((item) =>
                item.key === key ? { ...item, quantity: item.quantity + quantity } : item
              ),
            };
          }
          const newItem: BagItem = {
            key,
            productId: product.id,
            name: product.name,
            subtitle: product.subtitle,
            price: product.price,
            deliveryCharge: product.deliveryCharge ?? STANDARD_SHIPPING_FEE,
            image: product.images[0],
            size,
            color,
            quantity,
          };
          return { bag: [newItem, ...state.bag] };
        });
      },

      removeFromBag: (key) => {
        set((state) => {
          const updated = state.bag.filter((item) => item.key !== key);
          return { bag: updated, appliedPromo: keepPromoIfEligible(updated, state.appliedPromo) };
        });
      },

      updateQuantity: (key, delta) => {
        set((state) => {
          const updated = state.bag
            .map((item) =>
              item.key === key ? { ...item, quantity: item.quantity + delta } : item
            )
            .filter((item) => item.quantity > 0);
          return { bag: updated, appliedPromo: keepPromoIfEligible(updated, state.appliedPromo) };
        });
      },

      clearBag: () => set({ bag: [], appliedPromo: null }),

      toggleWishlist: (productId) => {
        set((state) => {
          const exists = state.wishlist.includes(productId);
          return {
            wishlist: exists
              ? state.wishlist.filter((id) => id !== productId)
              : [productId, ...state.wishlist],
          };
        });
      },

      recordView: (productId) => {
        set((state) => ({
          recentlyViewed: [
            productId,
            ...state.recentlyViewed.filter((id) => id !== productId),
          ].slice(0, 8),
        }));
      },

      applyPromoCode: (rawCode) => {
        const code = rawCode.trim().toUpperCase();
        if (!code) {
          return { ok: false, message: 'Enter a promo code to apply.' };
        }
        const promo = PROMO_CODES.find((p) => p.code === code);
        if (!promo) {
          return { ok: false, message: 'Invalid code. Try SS15, FIRSTEDIT, or FREESHIP.' };
        }
        const subtotal = get().bag.reduce((sum, item) => sum + item.price * item.quantity, 0);
        if (promo.minSubtotal && subtotal < promo.minSubtotal) {
          return {
            ok: false,
            message: `Requires a minimum subtotal of ${formatCurrency(promo.minSubtotal)}.`,
          };
        }
        set({ appliedPromo: promo });
        return { ok: true, message: `${promo.code} applied — ${promo.description}!` };
      },

      removePromoCode: () => set({ appliedPromo: null }),

      setExpressShipping: (express) => set({ expressShipping: express }),

      selectAddress: (id) => set({ selectedAddressId: id }),

      addAddress: (addressInput) => {
        const newAddr: ShippingAddress = {
          ...addressInput,
          id: `addr-${Date.now()}`,
        };
        set((state) => ({
          addresses: [newAddr, ...state.addresses],
          selectedAddressId: newAddr.id,
        }));
        return newAddr;
      },

      placeOrder: (paymentMethod, paymentLabel) => {
        const state = get();
        const totals = calculateBagTotals(
          state.bag,
          state.appliedPromo,
          state.expressShipping
        );
        const address =
          state.addresses.find((a) => a.id === state.selectedAddressId) ?? state.addresses[0];

        const orderId = `SS-${Math.floor(100000 + Math.random() * 900000)}`;
        const deliveryDays = state.expressShipping ? 2 : 5;
        const deliveryDate = new Date(Date.now() + deliveryDays * 86400000);
        const estimatedDelivery = deliveryDate.toLocaleDateString('en-IN', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        });

        const order: OrderRecord = {
          id: orderId,
          createdAt: new Date().toISOString(),
          items: [...state.bag],
          subtotal: totals.subtotal,
          discount: totals.discount,
          shippingFee: totals.shippingFee,
          tax: totals.tax,
          total: totals.total,
          paymentMethod,
          paymentLabel,
          address,
          status: 'Confirmed',
          estimatedDelivery,
        };

        set((prev) => ({
          orders: [order, ...prev.orders],
          bag: [],
          appliedPromo: null,
        }));

        return order;
      },
    }),
    {
      name: 'ss-girls-collections-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
