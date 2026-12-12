import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Check,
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
import { EditorialIcon } from '@/components/EditorialIcon';
import { ProductCard } from '@/components/ProductCard';
import { SwipeableBagItem } from '@/components/SwipeableBagItem';
import { StoreSidebar } from '@/components/StoreSidebar';
import { useCatalogStore } from '@/store/useCatalogStore';
import {
  calculateBagTotals,
  FREE_SHIPPING_THRESHOLD,
  useStore,
} from '@/store/useStore';
import { formatCurrency, formatCurrencyExact } from '@/utils/format';
import { triggerErrorHaptic, triggerSuccessHaptic } from '@/utils/haptics';
import { bagWhatsAppUrl } from '@/utils/whatsapp';

export default function BagScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [openingOrder, setOpeningOrder] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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
      <View className="px-5 pt-4 pb-6 flex-row items-end justify-between border-b border-hairline">
        <View>
          <AnimatedPressable onPress={() => setMenuOpen(true)} accessibilityLabel="Open menu" className="w-11 h-11 justify-center mb-2"><EditorialIcon name="menu" size={21} /></AnimatedPressable>
          <Text className="text-[10px] font-bold tracking-[2.5px] text-terracotta uppercase">
            YOUR SELECTION
          </Text>
          <Text style={{ fontFamily: 'Lastik-Regular', fontSize: 38, lineHeight: 43, color: '#1A1A1A' }}>
            The bag
          </Text>
        </View>
        {bag.length > 0 && (
          <View className="border-b border-obsidian pb-1">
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
            className="mx-5 mt-6 py-12 border-b border-hairline items-center"
          >
            <View className="w-16 h-16 border border-hairline items-center justify-center mb-5">
              <EditorialIcon name="cart" size={28} />
            </View>
            <Text style={{ fontFamily: 'Lastik-Regular', fontSize: 27, color: '#1A1A1A' }}>
              A little room for something new.
            </Text>
            <Text className="text-xs text-ash text-center mt-1.5 leading-5 max-w-[260px]">
              Find a piece you love, then add your size and colour.
            </Text>
            <AnimatedPressable
              haptic
              onPress={() => router.push('/(tabs)')}
              className="mt-5 bg-obsidian px-6 py-3.5 flex-row items-center gap-2"
            >
              <Text className="text-xs font-bold tracking-wider text-white">
                Explore the collection
              </Text>
            </AnimatedPressable>
          </Animated.View>

          <View className="mt-7">
            <Text style={{ fontFamily: 'Lastik-Regular', fontSize: 26, color: '#1A1A1A', marginHorizontal: 20, marginBottom: 15 }}>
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
              className="py-5 border-b border-hairline mb-4"
            >
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center gap-2">
                  <Truck
                    size={16}
                    color={totals.amountToFreeShipping === 0 ? '#9B7544' : '#1A1A1A'}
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
              <View className="h-1 bg-surface-muted overflow-hidden">
                <Animated.View
                  style={progressBarStyle}
                  className={`h-full ${
                    totals.amountToFreeShipping === 0 ? 'bg-sage' : 'bg-terracotta'
                  }`}
                />
              </View>
              <Text className="text-[10px] text-ash mt-1.5">Free delivery from {formatCurrency(FREE_SHIPPING_THRESHOLD)}</Text>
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
              className="mt-3 py-5 border-t border-hairline"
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
                      color={expressShipping ? '#9B7544' : '#1A1A1A'}
                      fill={expressShipping ? '#9B7544' : 'transparent'}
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
              className="mt-2 py-5 border-t border-hairline"
            >
              <View className="flex-row items-center gap-2 mb-2.5">
                <Tag size={14} color="#9B7544" />
                <Text className="text-xs font-extrabold uppercase tracking-wider text-obsidian">
                  Promo Code
                </Text>
              </View>

              {appliedPromo ? (
                <View className="flex-row items-center justify-between bg-sage/10 border border-sage/30 rounded-sm px-3.5 py-3">
                  <View className="flex-row items-center gap-2 flex-1">
                    <Check size={16} color="#9B7544" strokeWidth={2.5} />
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
                    className="w-7 h-7 items-center justify-center"
                  >
                    <X size={14} color="#1A1A1A" />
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
                      placeholderTextColor="#777777"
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


                  {promoFeedback && !promoFeedback.ok && (
                    <Text className="text-[11px] font-semibold text-terracotta mt-2">
                      {promoFeedback.message}
                    </Text>
                  )}
                </>
              )}
            </Animated.View>

            {/* Totals Breakdown */}
            <View className="mt-3 py-5 border-t border-hairline gap-2.5">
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
              <EditorialIcon name="whatsapp" size={17} />
              <Text className="text-xs font-extrabold tracking-widest text-white uppercase">
                Order on WhatsApp
              </Text>
              <ArrowRight size={15} color="#FFFFFF" />
            </AnimatedPressable>
          </View>
        </>
      )}
      <StoreSidebar visible={menuOpen} onClose={() => setMenuOpen(false)} />
    </View>
  );
}
