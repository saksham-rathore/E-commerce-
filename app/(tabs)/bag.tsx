import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Check,
  Lock,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  X,
  Zap,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { ProductCard } from '@/components/ProductCard';
import { SwipeableBagItem } from '@/components/SwipeableBagItem';
import { PRODUCTS, PROMO_CODES } from '@/data/catalog';
import {
  calculateBagTotals,
  EXPRESS_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  useStore,
} from '@/store/useStore';
import { useToastStore } from '@/store/useToastStore';
import { Product } from '@/types/store';
import { formatCurrency, formatCurrencyExact } from '@/utils/format';
import { triggerErrorHaptic, triggerSuccessHaptic } from '@/utils/haptics';

export default function BagScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const bag = useStore((s) => s.bag);
  const wishlist = useStore((s) => s.wishlist);
  const appliedPromo = useStore((s) => s.appliedPromo);
  const expressShipping = useStore((s) => s.expressShipping);

  const updateQuantity = useStore((s) => s.updateQuantity);
  const removeFromBag = useStore((s) => s.removeFromBag);
  const addToBag = useStore((s) => s.addToBag);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const applyPromoCode = useStore((s) => s.applyPromoCode);
  const removePromoCode = useStore((s) => s.removePromoCode);
  const setExpressShipping = useStore((s) => s.setExpressShipping);
  const showToast = useToastStore((s) => s.showToast);

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const totals = calculateBagTotals(bag, appliedPromo, expressShipping);

  const progressWidth = useSharedValue(totals.freeShippingProgress * 100);

  useEffect(() => {
    progressWidth.value = withTiming(totals.freeShippingProgress * 100, {
      duration: 450,
    });
  }, [totals.freeShippingProgress, progressWidth]);

  const progressBarStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  const handleApplyPromo = (codeOverride?: string) => {
    const code = codeOverride ?? promoInput;
    const res = applyPromoCode(code);
    setPromoFeedback(res);
    if (res.ok) {
      triggerSuccessHaptic();
      setPromoInput('');
    } else {
      triggerErrorHaptic();
    }
  };

  const handleQuickAdd = (product: Product) => {
    const defaultSize = product.sizes.includes('M') ? 'M' : product.sizes[0];
    const defaultColor = product.colors[0];
    addToBag(product, defaultSize, defaultColor, 1);
    showToast(
      `Added ${product.name}`,
      `Size ${defaultSize} · ${defaultColor.name}`,
      product.images[0]
    );
  };

  return (
    <View style={{ paddingTop: insets.top + 8 }} className="flex-1 bg-canvas">
      {/* Header */}
      <View className="px-5 pb-3 flex-row items-end justify-between">
        <View>
          <Text className="text-[10px] font-bold tracking-[2px] text-ash uppercase">
            SHOPPING BAG
          </Text>
          <Text className="text-[26px] font-black text-obsidian tracking-tight">
            Your Bag
          </Text>
        </View>
        {bag.length > 0 && (
          <View className="bg-surface px-3 py-1.5 rounded-full border border-hairline">
            <Text className="text-xs font-bold text-obsidian">
              {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
            </Text>
          </View>
        )}
      </View>

      {bag.length === 0 ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
        >
          <Animated.View
            entering={FadeInDown.duration(360)}
            className="mx-5 mt-3 bg-surface rounded-3xl p-7 border border-hairline items-center"
          >
            <View className="w-16 h-16 rounded-full bg-surface-muted items-center justify-center mb-4">
              <ShoppingBag size={28} color="#0E0E10" />
            </View>
            <Text className="text-lg font-black text-obsidian">
              Your bag is currently empty
            </Text>
            <Text className="text-xs text-ash text-center mt-1.5 leading-5 max-w-[260px]">
              Explore architectural outerwear, 500gsm fleece, and merino knitwear to build your look.
            </Text>
            <AnimatedPressable
              haptic
              onPress={() => router.push('/(tabs)/')}
              className="mt-5 bg-obsidian px-6 py-3.5 rounded-full flex-row items-center gap-2"
            >
              <Sparkles size={15} color="#FFFFFF" />
              <Text className="text-xs font-extrabold uppercase tracking-wider text-white">
                Explore New Drops
              </Text>
            </AnimatedPressable>
          </Animated.View>

          <View className="mt-7">
            <Text className="px-5 text-base font-extrabold text-obsidian mb-3">
              Quick Add Bestsellers
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
            >
              {PRODUCTS.slice(0, 4).map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={idx}
                  compact
                  isWishlisted={wishlist.includes(product.id)}
                  onPress={() => router.push(`/product/${product.id}`)}
                  onToggleWishlist={() => toggleWishlist(product.id)}
                  onQuickAdd={() => handleQuickAdd(product)}
                />
              ))}
            </ScrollView>
          </View>
        </ScrollView>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 140 }}
          >
            {/* Free Shipping Progress Banner */}
            <Animated.View
              entering={FadeIn.duration(300)}
              className="bg-surface rounded-2xl p-4 border border-hairline mb-4"
            >
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center gap-2">
                  <Truck
                    size={16}
                    color={totals.amountToFreeShipping === 0 ? '#3D6B58' : '#0E0E10'}
                  />
                  <Text className="text-xs font-bold text-obsidian">
                    {totals.amountToFreeShipping === 0
                      ? 'Complimentary courier shipping unlocked'
                      : `Add ${formatCurrency(totals.amountToFreeShipping)} for free courier shipping`}
                  </Text>
                </View>
                <Text className="text-[11px] font-bold text-ash">
                  {Math.round(totals.freeShippingProgress * 100)}%
                </Text>
              </View>
              <View className="h-2 rounded-full bg-surface-muted overflow-hidden">
                <Animated.View
                  style={progressBarStyle}
                  className={`h-full rounded-full ${
                    totals.amountToFreeShipping === 0 ? 'bg-sage' : 'bg-terracotta'
                  }`}
                />
              </View>
              <Text className="text-[10px] text-ash mt-1.5">
                Swipe left on any item to remove · Threshold ${FREE_SHIPPING_THRESHOLD}
              </Text>
            </Animated.View>

            {/* Bag Items */}
            {bag.map((item) => (
              <SwipeableBagItem
                key={item.key}
                item={item}
                onIncrement={() => updateQuantity(item.key, 1)}
                onDecrement={() => updateQuantity(item.key, -1)}
                onRemove={() => removeFromBag(item.key)}
                onPressProduct={() => router.push(`/product/${item.productId}`)}
              />
            ))}

            {/* Delivery Speed Toggle */}
            <Animated.View
              layout={LinearTransition.springify()}
              className="mt-2 bg-surface rounded-3xl p-4 border border-hairline"
            >
              <Text className="text-xs font-extrabold uppercase tracking-wider text-obsidian mb-3">
                Delivery Speed
              </Text>
              <View className="flex-row gap-2.5">
                <AnimatedPressable
                  haptic
                  onPress={() => setExpressShipping(false)}
                  className={`flex-1 p-3 rounded-2xl border ${
                    !expressShipping
                      ? 'bg-obsidian border-obsidian'
                      : 'bg-surface-muted border-hairline'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      !expressShipping ? 'text-white' : 'text-obsidian'
                    }`}
                  >
                    Standard Courier
                  </Text>
                  <Text
                    className={`text-[11px] mt-0.5 ${
                      !expressShipping ? 'text-white/75' : 'text-ash'
                    }`}
                  >
                    4–5 days ·{' '}
                    {totals.subtotal >= FREE_SHIPPING_THRESHOLD
                      ? 'FREE'
                      : `$${STANDARD_SHIPPING_FEE}`}
                  </Text>
                </AnimatedPressable>

                <AnimatedPressable
                  haptic
                  onPress={() => setExpressShipping(true)}
                  className={`flex-1 p-3 rounded-2xl border ${
                    expressShipping
                      ? 'bg-obsidian border-obsidian'
                      : 'bg-surface-muted border-hairline'
                  }`}
                >
                  <View className="flex-row items-center gap-1">
                    <Zap
                      size={12}
                      color={expressShipping ? '#C85A32' : '#0E0E10'}
                      fill={expressShipping ? '#C85A32' : 'transparent'}
                    />
                    <Text
                      className={`text-xs font-bold ${
                        expressShipping ? 'text-white' : 'text-obsidian'
                      }`}
                    >
                      Express Air
                    </Text>
                  </View>
                  <Text
                    className={`text-[11px] mt-0.5 ${
                      expressShipping ? 'text-white/75' : 'text-ash'
                    }`}
                  >
                    1–2 days · ${EXPRESS_SHIPPING_FEE}
                  </Text>
                </AnimatedPressable>
              </View>
            </Animated.View>

            {/* Promo Code Card */}
            <Animated.View
              layout={LinearTransition.springify()}
              className="mt-3 bg-surface rounded-3xl p-4 border border-hairline"
            >
              <View className="flex-row items-center gap-2 mb-2.5">
                <Tag size={14} color="#C85A32" />
                <Text className="text-xs font-extrabold uppercase tracking-wider text-obsidian">
                  Promo Code
                </Text>
              </View>

              {appliedPromo ? (
                <View className="flex-row items-center justify-between bg-sage/10 border border-sage/30 rounded-2xl px-3.5 py-3">
                  <View className="flex-row items-center gap-2 flex-1">
                    <Check size={16} color="#3D6B58" strokeWidth={2.5} />
                    <View className="flex-1">
                      <Text className="text-xs font-extrabold text-sage">
                        {appliedPromo.code} APPLIED
                      </Text>
                      <Text className="text-[11px] text-charcoal">
                        {appliedPromo.description}
                      </Text>
                    </View>
                  </View>
                  <AnimatedPressable
                    haptic
                    onPress={() => {
                      removePromoCode();
                      setPromoFeedback(null);
                    }}
                    className="w-7 h-7 rounded-full bg-white items-center justify-center"
                  >
                    <X size={14} color="#0E0E10" />
                  </AnimatedPressable>
                </View>
              ) : (
                <>
                  <View className="flex-row items-center gap-2">
                    <TextInput
                      value={promoInput}
                      onChangeText={setPromoInput}
                      autoCapitalize="characters"
                      placeholder="Enter code (e.g. KOVA15)"
                      placeholderTextColor="#9A98A0"
                      className="flex-1 bg-surface-muted rounded-2xl px-4 py-3 text-xs font-bold text-obsidian border border-hairline"
                    />
                    <AnimatedPressable
                      haptic
                      onPress={() => handleApplyPromo()}
                      className="bg-obsidian px-5 py-3.5 rounded-2xl"
                    >
                      <Text className="text-xs font-extrabold text-white uppercase tracking-wider">
                        Apply
                      </Text>
                    </AnimatedPressable>
                  </View>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 6, marginTop: 10 }}
                  >
                    {PROMO_CODES.map((promo) => (
                      <AnimatedPressable
                        key={promo.code}
                        haptic
                        onPress={() => handleApplyPromo(promo.code)}
                        className="bg-surface-muted px-3 py-1.5 rounded-full border border-hairline flex-row items-center gap-1"
                      >
                        <Text className="text-[10px] font-extrabold text-terracotta">
                          {promo.code}
                        </Text>
                        <Text className="text-[10px] text-ash">
                          · {promo.description}
                        </Text>
                      </AnimatedPressable>
                    ))}
                  </ScrollView>

                  {promoFeedback && !promoFeedback.ok && (
                    <Text className="text-[11px] font-semibold text-terracotta mt-2">
                      {promoFeedback.message}
                    </Text>
                  )}
                </>
              )}
            </Animated.View>

            {/* Totals Breakdown */}
            <View className="mt-3 bg-surface rounded-3xl p-4 border border-hairline gap-2.5">
              <View className="flex-row justify-between">
                <Text className="text-xs text-ash">Subtotal</Text>
                <Text className="text-xs font-bold text-obsidian">
                  {formatCurrencyExact(totals.subtotal)}
                </Text>
              </View>

              {totals.discount > 0 && (
                <View className="flex-row justify-between">
                  <Text className="text-xs font-semibold text-sage">
                    Promo Discount ({appliedPromo?.code})
                  </Text>
                  <Text className="text-xs font-bold text-sage">
                    -{formatCurrencyExact(totals.discount)}
                  </Text>
                </View>
              )}

              <View className="flex-row justify-between">
                <Text className="text-xs text-ash">
                  Shipping ({expressShipping ? 'Express' : 'Standard'})
                </Text>
                <Text className="text-xs font-bold text-obsidian">
                  {totals.shippingFee === 0
                    ? 'FREE'
                    : formatCurrencyExact(totals.shippingFee)}
                </Text>
              </View>

              <View className="flex-row justify-between">
                <Text className="text-xs text-ash">Estimated Tax (8%)</Text>
                <Text className="text-xs font-bold text-obsidian">
                  {formatCurrencyExact(totals.tax)}
                </Text>
              </View>

              <View className="h-[1px] bg-hairline my-1" />

              <View className="flex-row justify-between items-center">
                <Text className="text-sm font-extrabold text-obsidian">Total</Text>
                <Text className="text-lg font-black text-obsidian">
                  {formatCurrencyExact(totals.total)}
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Sticky Checkout Bar */}
          <View className="absolute bottom-0 left-0 right-0 bg-surface/95 border-t border-hairline px-5 py-3.5 flex-row items-center gap-3.5">
            <View>
              <Text className="text-[10px] font-semibold uppercase tracking-wider text-ash">
                Total Due
              </Text>
              <Text className="text-[20px] font-black text-obsidian">
                {formatCurrencyExact(totals.total)}
              </Text>
            </View>

            <AnimatedPressable
              haptic
              onPress={() => router.push('/checkout')}
              className="flex-1 h-14 rounded-full bg-obsidian flex-row items-center justify-center gap-2 shadow-md"
            >
              <Lock size={15} color="#FFFFFF" />
              <Text className="text-xs font-extrabold tracking-widest text-white uppercase">
                Proceed to Payment
              </Text>
              <ArrowRight size={15} color="#FFFFFF" />
            </AnimatedPressable>
          </View>
        </>
      )}
    </View>
  );
}
