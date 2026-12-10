import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Check,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  X,
  Zap,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, View } from 'react-native';
import { Text, TextInput } from '@/components/AppText';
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
import { PROMO_CODES } from '@/data/catalog';
import { useCatalogStore } from '@/store/useCatalogStore';
import {
  calculateBagTotals,
  FREE_SHIPPING_THRESHOLD,
  useStore,
} from '@/store/useStore';
import { Product } from '@/types/store';
import { formatCurrency, formatCurrencyExact } from '@/utils/format';
import { triggerErrorHaptic, triggerSuccessHaptic } from '@/utils/haptics';
import { bagWhatsAppUrl } from '@/utils/whatsapp';

export default function BagScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [openingOrder, setOpeningOrder] = useState(false);

  const bag = useStore((s) => s.bag);
  const wishlist = useStore((s) => s.wishlist);
  const appliedPromo = useStore((s) => s.appliedPromo);
  const expressShipping = useStore((s) => s.expressShipping);

  const updateQuantity = useStore((s) => s.updateQuantity);
  const removeFromBag = useStore((s) => s.removeFromBag);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const applyPromoCode = useStore((s) => s.applyPromoCode);
  const removePromoCode = useStore((s) => s.removePromoCode);
  const setExpressShipping = useStore((s) => s.setExpressShipping);
  const products = useCatalogStore((s) => s.products);

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const totals = calculateBagTotals(bag, appliedPromo, expressShipping);
  const standardShipping = calculateBagTotals(bag, appliedPromo, false).shippingFee;
  const expressShippingFee = calculateBagTotals(bag, appliedPromo, true).shippingFee;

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
    router.push(`/product/${product.id}`);
  };
  const handleOrder = async () => {
    if (openingOrder || bag.length === 0) return;
    setOpeningOrder(true);
    try {
      await Linking.openURL(bagWhatsAppUrl(bag, totals.subtotal, totals.shippingFee, totals.total, expressShipping));
    } catch {
      Alert.alert('WhatsApp unavailable', 'Install WhatsApp or open this store on a device with WhatsApp.');
    } finally {
      setTimeout(() => setOpeningOrder(false), 900);
    }
  };

  return (
    <View style={{ paddingTop: insets.top + 8 }} className="flex-1 bg-canvas">
      {/* Header */}
      <View className="px-5 pb-3 flex-row items-end justify-between">
        <View>
          <Text className="text-[10px] font-bold tracking-[2px] text-ash uppercase">
            SHOPPING BAG
          </Text>
          <Text style={{ fontFamily: 'Lastik-Regular', fontSize: 32, lineHeight: 38, color: '#33272A' }}>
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
            className="mx-5 mt-3 bg-surface rounded-sm p-7 border border-hairline items-center"
          >
            <View className="w-16 h-16 rounded-full bg-surface-muted items-center justify-center mb-4">
              <ShoppingBag size={28} color="#33272A" />
            </View>
            <Text className="text-lg font-black text-obsidian">
              Your bag is currently empty
            </Text>
            <Text className="text-xs text-ash text-center mt-1.5 leading-5 max-w-[260px]">
              Find a piece you love, then add your size and colour.
            </Text>
            <AnimatedPressable
              haptic
              onPress={() => router.push('/(tabs)')}
              className="mt-5 bg-obsidian px-6 py-3.5 flex-row items-center gap-2"
            >
              <Sparkles size={15} color="#FFFFFF" />
              <Text className="text-xs font-extrabold uppercase tracking-wider text-white">
                Explore the collection
              </Text>
            </AnimatedPressable>
          </Animated.View>

          <View className="mt-7">
            <Text className="px-5 text-base font-extrabold text-obsidian mb-3">
              Start with these
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
            >
              {products.slice(0, 4).map((product, idx) => (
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
              className="bg-surface rounded-sm p-4 border border-hairline mb-4"
            >
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center gap-2">
                  <Truck
                    size={16}
                    color={totals.amountToFreeShipping === 0 ? '#657A67' : '#33272A'}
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
                Swipe left to remove · Free delivery from {formatCurrency(FREE_SHIPPING_THRESHOLD)}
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
              className="mt-2 bg-surface rounded-sm p-4 border border-hairline"
            >
              <Text className="text-xs font-extrabold uppercase tracking-wider text-obsidian mb-3">
                Delivery Speed
              </Text>
              <View className="flex-row gap-2.5">
                <AnimatedPressable
                  haptic
                  onPress={() => setExpressShipping(false)}
                  className={`flex-1 p-3 rounded-sm border ${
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
                    {standardShipping === 0 ? 'FREE' : formatCurrency(standardShipping)}
                  </Text>
                </AnimatedPressable>

                <AnimatedPressable
                  haptic
                  onPress={() => setExpressShipping(true)}
                  className={`flex-1 p-3 rounded-sm border ${
                    expressShipping
                      ? 'bg-obsidian border-obsidian'
                      : 'bg-surface-muted border-hairline'
                  }`}
                >
                  <View className="flex-row items-center gap-1">
                    <Zap
                      size={12}
                      color={expressShipping ? '#A66363' : '#33272A'}
                      fill={expressShipping ? '#A66363' : 'transparent'}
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
                    1–2 days · {expressShippingFee === 0 ? 'FREE' : formatCurrency(expressShippingFee)}
                  </Text>
                </AnimatedPressable>
              </View>
            </Animated.View>

            {/* Promo Code Card */}
            <Animated.View
              layout={LinearTransition.springify()}
              className="mt-3 bg-surface rounded-sm p-4 border border-hairline"
            >
              <View className="flex-row items-center gap-2 mb-2.5">
                <Tag size={14} color="#A66363" />
                <Text className="text-xs font-extrabold uppercase tracking-wider text-obsidian">
                  Promo Code
                </Text>
              </View>

              {appliedPromo ? (
                <View className="flex-row items-center justify-between bg-sage/10 border border-sage/30 rounded-sm px-3.5 py-3">
                  <View className="flex-row items-center gap-2 flex-1">
                    <Check size={16} color="#657A67" strokeWidth={2.5} />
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
                    <X size={14} color="#33272A" />
                  </AnimatedPressable>
                </View>
              ) : (
                <>
                  <View className="flex-row items-center gap-2">
                    <TextInput
                      value={promoInput}
                      onChangeText={setPromoInput}
                      autoCapitalize="characters"
                      placeholder="Enter code (e.g. SS15)"
                      placeholderTextColor="#9A98A0"
                      className="flex-1 bg-surface-muted rounded-sm px-4 py-3 text-xs font-bold text-obsidian border border-hairline"
                    />
                    <AnimatedPressable
                      haptic
                      onPress={() => handleApplyPromo()}
                      className="bg-obsidian px-5 py-3.5 rounded-sm"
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
            <View className="mt-3 bg-surface rounded-sm p-4 border border-hairline gap-2.5">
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

              <View className="h-[1px] bg-hairline my-1" />

              <View className="flex-row justify-between items-center">
                <Text className="text-sm font-extrabold text-obsidian">Total</Text>
                <Text className="text-lg font-black text-obsidian">
                  {formatCurrencyExact(totals.total)}
                </Text>
              </View>
            </View>
            <AnimatedPressable onPress={() => router.push('/checkout')} className="mt-4 py-3 border-b border-hairline flex-row items-center justify-between" accessibilityLabel="View online payment options">
              <Text className="text-xs font-bold text-obsidian">View online payment options</Text>
              <ArrowRight size={16} color="#653B43" />
            </AnimatedPressable>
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
              onPress={handleOrder}
              disabled={openingOrder}
              className="flex-1 h-14 bg-obsidian flex-row items-center justify-center gap-2"
            >
              <MessageCircle size={15} color="#FFFFFF" />
              <Text className="text-xs font-extrabold tracking-widest text-white uppercase">
                Order on WhatsApp
              </Text>
              <ArrowRight size={15} color="#FFFFFF" />
            </AnimatedPressable>
          </View>
        </>
      )}
    </View>
  );
}
