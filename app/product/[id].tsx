import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ExpoLinking from 'expo-linking';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Heart,
  Ruler,
  MessageCircle,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Dimensions, Linking, Modal, Platform, Share, NativeScrollEvent, NativeSyntheticEvent, ScrollView, View } from 'react-native';
import { Text } from '@/components/AppText';
import Animated, {
  FadeIn,
  FadeInDown,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { PRODUCTS } from '@/data/catalog';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useStore } from '@/store/useStore';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '@/store/useStore';
import { useToastStore } from '@/store/useToastStore';
import { formatCurrency } from '@/utils/format';
import { triggerMediumHaptic, triggerSuccessHaptic } from '@/utils/haptics';
import { productWhatsAppUrl } from '@/utils/whatsapp';
import { priceForSize, sizeSurcharge } from '@/utils/pricing';

const SCREEN_WIDTH = Math.min(Dimensions.get('window').width, 430);

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const products = useCatalogStore((s) => s.products);
  const catalogLoading = useCatalogStore((s) => s.loading);
  const foundProduct = products.find((p) => p.id === id);
  const product = foundProduct ?? PRODUCTS[0];

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.includes('M') ? 'M' : product.sizes[0]
  );
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [buying, setBuying] = useState(false);
  const buyLock = useRef(false);
  const addLock = useRef(false);

  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToBag = useStore((s) => s.addToBag);
  const recordView = useStore((s) => s.recordView);
  const showToast = useToastStore((s) => s.showToast);

  const isWishlisted = wishlist.includes(product.id);

  const heartScale = useSharedValue(1);
  const btnScale = useSharedValue(1);

  useEffect(() => {
    if (foundProduct) recordView(foundProduct.id);
  }, [foundProduct?.id, recordView]);
  useEffect(() => {
    if (foundProduct) {
      setSelectedSize(foundProduct.sizes.includes('M') ? 'M' : foundProduct.sizes[0]);
      setSelectedColor(foundProduct.colors[0]);
    }
  }, [foundProduct?.id]);

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const btnAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }));

  const handleToggleHeart = () => {
    triggerMediumHaptic();
    heartScale.value = withSequence(
      withSpring(1.36, { damping: 9, stiffness: 360 }),
      withSpring(1, { damping: 12, stiffness: 260 })
    );
    toggleWishlist(product.id);
  };

  const handleAddToBag = () => {
    if (justAdded) { router.push('/(tabs)/bag'); return; }
    if (addLock.current) return;
    addLock.current = true;
    triggerSuccessHaptic();
    btnScale.value = withSequence(
      withSpring(0.93, { damping: 12, stiffness: 340 }),
      withSpring(1, { damping: 14, stiffness: 260 })
    );
    addToBag(product, selectedSize, selectedColor, 1);
    setJustAdded(true);
    showToast(
      `Added ${product.name}`,
      `Size ${selectedSize} · ${selectedColor.name}`,
      product.images[0]
    );
    setTimeout(() => { addLock.current = false; }, 600);
    setTimeout(() => setJustAdded(false), 3000);
  };
  const handleBuyNow = async () => {
    if (buyLock.current) return;
    buyLock.current = true;
    setBuying(true);
    try {
      await Linking.openURL(productWhatsAppUrl(product, selectedSize, selectedColor));
    } catch {
      Alert.alert('WhatsApp unavailable', 'Install WhatsApp or open the store on a device with WhatsApp.');
    } finally {
      setTimeout(() => { buyLock.current = false; setBuying(false); }, 900);
    }
  };
  const handleShare = async () => {
    const url = Platform.OS === 'web' && typeof window !== 'undefined'
      ? `${window.location.origin}/product/${encodeURIComponent(product.id)}`
      : ExpoLinking.createURL(`/product/${product.id}`);
    const message = `${product.name} · from ${formatCurrency(product.price)}\n${url}`;
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: product.name, text: message, url });
      } else if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
        await navigator.clipboard.writeText(message);
        Alert.alert('Link copied', 'Share this product with someone.');
      } else {
        await Share.share({ message, title: product.name });
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') Alert.alert('Share unavailable', 'Try sharing again.');
    }
  };

  const handleGalleryScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setActiveImage(idx);
  };

  const selectedPrice = priceForSize(product, selectedSize);
  const selectedOriginalPrice = product.originalPrice ? product.originalPrice + sizeSurcharge(product, selectedSize) : undefined;
  const discountPct = selectedOriginalPrice
    ? Math.round(((selectedOriginalPrice - selectedPrice) / selectedOriginalPrice) * 100)
    : 0;
  const delivery = selectedPrice >= FREE_SHIPPING_THRESHOLD ? 0 : product.deliveryCharge ?? STANDARD_SHIPPING_FEE;

  if (!foundProduct) {
    return <View className="flex-1 bg-canvas items-center justify-center px-6">
      <Text className="text-lg font-bold text-obsidian">{catalogLoading ? 'Loading piece…' : 'Piece not found'}</Text>
      <AnimatedPressable onPress={() => router.back()} className="mt-4 border-b border-terracotta py-2"><Text className="text-terracotta">Back to collection</Text></AnimatedPressable>
    </View>;
  }

  return (
    <View className="flex-1 bg-canvas">
      {/* Floating Header Controls */}
      <View
        style={{ top: insets.top + 8 }}
        className="absolute left-4 right-4 z-30 flex-row items-center justify-between"
      >
        <AnimatedPressable
          haptic
          onPress={() => router.back()}
          className="w-11 h-11 rounded-full bg-surface/90 border border-hairline items-center justify-center shadow-sm"
        >
          <ArrowLeft size={20} color="#33272A" />
        </AnimatedPressable>

        <View className="flex-row gap-2">
          <AnimatedPressable onPress={handleShare} accessibilityLabel="Share product" className="w-11 h-11 rounded-full bg-surface/90 border border-hairline items-center justify-center shadow-sm">
            <Share2 size={19} color="#33272A" />
          </AnimatedPressable>
          <AnimatedPressable onPress={handleToggleHeart} accessibilityLabel="Save product" className="w-11 h-11 rounded-full bg-surface/90 border border-hairline items-center justify-center shadow-sm">
            <Animated.View style={heartStyle}><Heart size={20} color={isWishlisted ? '#A66363' : '#33272A'} fill={isWishlisted ? '#A66363' : 'transparent'} /></Animated.View>
          </AnimatedPressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 180 }}
      >
        {/* Swipeable Product Image Gallery */}
        <View className="relative bg-surface-muted">
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleGalleryScroll}
          >
            {product.images.map((uri, idx) => (
              <Image
                key={`${product.id}-img-${idx}`}
                source={{ uri }}
                style={{ width: SCREEN_WIDTH, height: SCREEN_WIDTH * 1.16 }}
                contentFit="cover"
                transition={260}
              />
            ))}
          </ScrollView>

          {/* Gallery Indicators */}
          <View className="absolute bottom-4 left-0 right-0 flex-row items-center justify-center gap-1.5">
            {product.images.map((_, idx) => (
              <View
                key={idx}
                className={`h-1.5 rounded-full ${
                  idx === activeImage ? 'w-7 bg-obsidian' : 'w-1.5 bg-obsidian/30'
                }`}
              />
            ))}
          </View>

          {product.badge && (
            <View className="absolute bottom-4 left-5 bg-obsidian px-3 py-1 rounded-full">
              <Text className="text-[10px] font-bold tracking-widest text-white uppercase">
                {product.badge}
              </Text>
            </View>
          )}
        </View>

        {/* Product Info */}
        <Animated.View
          entering={FadeInDown.duration(360).springify()}
          className="px-5 pt-5"
        >
          <View className="flex-row items-center justify-between">
            <Text className="text-[11px] font-bold tracking-[2px] text-terracotta uppercase">
              {product.department || 'Girls'} · {product.category}
            </Text>
            <View className="flex-row items-center gap-1 bg-surface px-2.5 py-1 rounded-full border border-hairline">
              <Star size={12} color="#C08B65" fill="#C08B65" />
              <Text className="text-xs font-bold text-obsidian">
                {product.rating.toFixed(1)}
              </Text>
              <Text className="text-[11px] text-ash">({product.reviewCount})</Text>
            </View>
          </View>

          <Text style={{ fontFamily: 'Lastik-Regular', fontSize: 30, lineHeight: 36, color: '#33272A', marginTop: 8 }}>
            {product.name}
          </Text>
          <Text className="text-[13px] font-medium text-ash mt-0.5">
            {product.subtitle} · {product.fit}
          </Text>

          <View className="flex-row items-center gap-2.5 mt-3">
            <Text className="text-[24px] font-black text-obsidian">
              {formatCurrency(selectedPrice)}
            </Text>
            {product.originalPrice && (
              <>
                <Text className="text-base text-ash line-through">
                  {formatCurrency(selectedOriginalPrice ?? product.originalPrice)}
                </Text>
                <View className="bg-terracotta/15 px-2.5 py-1 rounded-full">
                  <Text className="text-[11px] font-bold text-terracotta">
                    SAVE {discountPct}%
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Color Selector */}
          <View className="mt-6">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-xs font-bold uppercase tracking-wider text-obsidian">
                Colorway
              </Text>
              <Text className="text-xs font-semibold text-ash">
                {selectedColor.name}
              </Text>
            </View>
            <View className="flex-row items-center gap-3">
              {product.colors.map((color) => {
                const active = color.name === selectedColor.name;
                return (
                  <AnimatedPressable
                    key={color.name}
                    haptic
                    scaleTo={0.9}
                    onPress={() => { setSelectedColor(color); setJustAdded(false); }}
                    className={`p-1 rounded-full border-2 ${
                      active ? 'border-obsidian' : 'border-transparent'
                    }`}
                  >
                    <View
                      style={{ backgroundColor: color.hex }}
                      className="w-8 h-8 rounded-full border border-black/15"
                    />
                  </AnimatedPressable>
                );
              })}
            </View>
          </View>

          {/* Size Selector */}
          <View className="mt-6">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-xs font-bold uppercase tracking-wider text-obsidian">
                Select Size
              </Text>
              <AnimatedPressable
                haptic
                onPress={() => setSizeGuideOpen(true)}
                className="flex-row items-center gap-1"
              >
                <Ruler size={13} color="#A66363" />
                <Text className="text-xs font-bold text-terracotta">Size Guide</Text>
              </AnimatedPressable>
            </View>

            <View className="flex-row flex-wrap gap-2.5">
              {product.sizes.map((size) => {
                const active = size === selectedSize;
                return (
                  <AnimatedPressable
                    key={size}
                    haptic
                    scaleTo={0.92}
                    onPress={() => { setSelectedSize(size); setJustAdded(false); }}
                    className={`min-w-[54px] px-4 py-3 items-center justify-center border ${
                      active
                        ? 'bg-obsidian border-obsidian'
                        : 'bg-surface border-hairline'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold tracking-wider ${
                        active ? 'text-white' : 'text-obsidian'
                      }`}
                    >
                      {size}
                    </Text>
                    <Text className={`text-[10px] mt-1 ${active ? 'text-white/75' : 'text-ash'}`}>{formatCurrency(priceForSize(product, size))}</Text>
                  </AnimatedPressable>
                );
              })}
            </View>
          </View>

          {/* Description */}
          <View className="mt-7 py-5 border-t border-hairline">
            <Text className="text-[13px] text-charcoal leading-[20px]">
              {product.description}
            </Text>
          </View>

          {/* Expandable Fabric & Craftsmanship */}
          <Animated.View
            layout={LinearTransition.springify()}
            className="mt-2 border-t border-hairline overflow-hidden"
          >
            <AnimatedPressable
              haptic
              onPress={() => setDetailsOpen((prev) => !prev)}
              className="p-4 flex-row items-center justify-between"
            >
              <Text className="text-xs font-extrabold uppercase tracking-wider text-obsidian">
                Fabric & Craftsmanship
              </Text>
              {detailsOpen ? (
                <ChevronUp size={18} color="#33272A" />
              ) : (
                <ChevronDown size={18} color="#33272A" />
              )}
            </AnimatedPressable>

            {detailsOpen && (
              <Animated.View
                entering={FadeIn.duration(220)}
                className="px-4 pb-4 gap-2"
              >
                {product.details.map((line) => (
                  <View key={line} className="flex-row items-center gap-2.5">
                    <View className="w-1.5 h-1.5 rounded-full bg-terracotta" />
                    <Text className="text-xs text-charcoal flex-1 leading-[18px]">
                      {line}
                    </Text>
                  </View>
                ))}
              </Animated.View>
            )}
          </Animated.View>

          {/* Trust Badges */}
          <View className="flex-row gap-3 mt-4">
            <View className="flex-1 p-3.5 flex-row items-center gap-2.5 border-t border-hairline">
              <Truck size={18} color="#33272A" />
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-obsidian">
                  Delivery
                </Text>
                <Text className="text-[10px] text-ash">{delivery === 0 ? 'Free' : formatCurrency(delivery)}</Text>
              </View>
            </View>
            <View className="flex-1 p-3.5 flex-row items-center gap-2.5 border-t border-hairline">
              <ShieldCheck size={18} color="#657A67" />
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-obsidian">
                  {product.returnEligible === false ? 'Final sale' : '3-Day Returns'}
                </Text>
                <Text className="text-[10px] text-ash">{product.returnEligible === false ? 'Returns unavailable' : 'From delivery date'}</Text>
              </View>
            </View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Sticky purchase bar */}
      <View
        style={{ paddingBottom: Math.max(insets.bottom, 14) }}
        className="absolute bottom-0 left-0 right-0 bg-surface/95 border-t border-hairline px-5 pt-3.5"
      >
        <View className="flex-row items-baseline justify-between mb-3">
          <Text className="text-[12px] text-ash">Item + delivery</Text>
          <Text className="text-[19px] font-bold text-obsidian">{formatCurrency(selectedPrice + delivery)}</Text>
        </View>
        <View className="flex-row gap-2.5">
        <Animated.View style={[{ flex: 1 }, btnAnimStyle]}>
          <AnimatedPressable
            onPress={handleAddToBag}
            className={`h-14 px-2 flex-row items-center justify-center gap-1.5 border ${
              justAdded ? 'bg-sage border-sage' : 'bg-surface border-obsidian'
            }`}
          >
            {justAdded ? (
              <>
                <Check size={18} color="#FFFFFF" strokeWidth={2.8} />
                <Text className="text-xs font-bold text-white">
                  View bag
                </Text>
              </>
            ) : (
              <>
                <ShoppingBag size={16} color="#33272A" />
                <Text className="text-xs font-bold text-obsidian">
                  Add to bag
                </Text>
              </>
            )}
          </AnimatedPressable>
        </Animated.View>
        <AnimatedPressable onPress={handleBuyNow} disabled={buying} className="flex-[1.5] h-14 bg-obsidian flex-row items-center justify-center gap-2" accessibilityLabel="Buy now on WhatsApp">
          <MessageCircle size={17} color="#FFF9F1" />
          <Text className="text-xs font-bold text-white">{buying ? 'Opening WhatsApp…' : 'Buy now'}</Text>
        </AnimatedPressable>
        </View>
        <Text className="text-[10px] text-ash text-center mt-2">Opens a ready-to-send WhatsApp message</Text>
      </View>

      {/* Size Guide Modal */}
      <Modal
        visible={sizeGuideOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setSizeGuideOpen(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View
            style={{ paddingBottom: Math.max(insets.bottom, 20) }}
            className="bg-surface rounded-t-3xl p-6"
          >
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-base font-black text-obsidian">
                  Size Guide
                </Text>
                <Text className="text-xs text-ash">
                  {product.fit}
                </Text>
              </View>
              <AnimatedPressable
                haptic
                onPress={() => setSizeGuideOpen(false)}
                className="w-9 h-9 rounded-full bg-surface-muted items-center justify-center"
              >
                <X size={18} color="#33272A" />
              </AnimatedPressable>
            </View>

            <View className="border-t border-hairline pt-4">
              <Text className="text-xs font-bold text-obsidian mb-3">Available sizes</Text>
              <View className="flex-row flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <View key={size} className="min-w-[52px] border border-hairline px-3 py-2 items-center">
                    <Text className="text-xs text-charcoal">{size}</Text>
                  </View>
                ))}
              </View>
              <Text className="text-xs text-ash leading-5 mt-4">
                Fit: {product.fit}. Check the product description for fabric and care details.
              </Text>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
