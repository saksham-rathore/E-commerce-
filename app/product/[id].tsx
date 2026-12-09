import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Heart,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  View,
} from 'react-native';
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
import { useStore } from '@/store/useStore';
import { useToastStore } from '@/store/useToastStore';
import { formatCurrency } from '@/utils/format';
import { triggerMediumHaptic, triggerSuccessHaptic } from '@/utils/haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const product = PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.includes('M') ? 'M' : product.sizes[0]
  );
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToBag = useStore((s) => s.addToBag);
  const recordView = useStore((s) => s.recordView);
  const showToast = useToastStore((s) => s.showToast);

  const isWishlisted = wishlist.includes(product.id);

  const heartScale = useSharedValue(1);
  const btnScale = useSharedValue(1);

  useEffect(() => {
    recordView(product.id);
  }, [product.id, recordView]);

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
    setTimeout(() => setJustAdded(false), 1600);
  };

  const handleGalleryScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setActiveImage(idx);
  };

  const discountPct = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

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
          <ArrowLeft size={20} color="#0E0E10" />
        </AnimatedPressable>

        <AnimatedPressable
          onPress={handleToggleHeart}
          className="w-11 h-11 rounded-full bg-surface/90 border border-hairline items-center justify-center shadow-sm"
        >
          <Animated.View style={heartStyle}>
            <Heart
              size={20}
              color={isWishlisted ? '#C85A32' : '#0E0E10'}
              fill={isWishlisted ? '#C85A32' : 'transparent'}
            />
          </Animated.View>
        </AnimatedPressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 }}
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
              KOVA STUDIO · {product.category}
            </Text>
            <View className="flex-row items-center gap-1 bg-surface px-2.5 py-1 rounded-full border border-hairline">
              <Star size={12} color="#C99E48" fill="#C99E48" />
              <Text className="text-xs font-bold text-obsidian">
                {product.rating.toFixed(1)}
              </Text>
              <Text className="text-[11px] text-ash">({product.reviewCount})</Text>
            </View>
          </View>

          <Text className="text-[24px] font-black text-obsidian tracking-tight mt-2">
            {product.name}
          </Text>
          <Text className="text-[13px] font-medium text-ash mt-0.5">
            {product.subtitle} · {product.fit}
          </Text>

          <View className="flex-row items-center gap-2.5 mt-3">
            <Text className="text-[24px] font-black text-obsidian">
              {formatCurrency(product.price)}
            </Text>
            {product.originalPrice && (
              <>
                <Text className="text-base text-ash line-through">
                  {formatCurrency(product.originalPrice)}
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
                    onPress={() => setSelectedColor(color)}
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
                <Ruler size={13} color="#C85A32" />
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
                    onPress={() => setSelectedSize(size)}
                    className={`min-w-[54px] px-4 py-3 rounded-2xl items-center justify-center border ${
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
                  </AnimatedPressable>
                );
              })}
            </View>
          </View>

          {/* Description */}
          <View className="mt-6 bg-surface rounded-3xl p-4 border border-hairline">
            <Text className="text-[13px] text-charcoal leading-[20px]">
              {product.description}
            </Text>
          </View>

          {/* Expandable Fabric & Craftsmanship */}
          <Animated.View
            layout={LinearTransition.springify()}
            className="mt-4 bg-surface rounded-3xl border border-hairline overflow-hidden"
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
                <ChevronUp size={18} color="#0E0E10" />
              ) : (
                <ChevronDown size={18} color="#0E0E10" />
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
            <View className="flex-1 bg-surface-muted rounded-2xl p-3.5 flex-row items-center gap-2.5 border border-hairline">
              <Truck size={18} color="#0E0E10" />
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-obsidian">
                  Free Courier
                </Text>
                <Text className="text-[10px] text-ash">Orders $200+</Text>
              </View>
            </View>
            <View className="flex-1 bg-surface-muted rounded-2xl p-3.5 flex-row items-center gap-2.5 border border-hairline">
              <ShieldCheck size={18} color="#3D6B58" />
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-obsidian">
                  30-Day Returns
                </Text>
                <Text className="text-[10px] text-ash">Instant pickup</Text>
              </View>
            </View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Sticky Add to Bag Bar */}
      <View
        style={{ paddingBottom: Math.max(insets.bottom, 14) }}
        className="absolute bottom-0 left-0 right-0 bg-surface/95 border-t border-hairline px-5 pt-3.5 flex-row items-center gap-3.5"
      >
        <View>
          <Text className="text-[10px] font-semibold uppercase tracking-wider text-ash">
            Total Price
          </Text>
          <Text className="text-[20px] font-black text-obsidian">
            {formatCurrency(product.price)}
          </Text>
        </View>

        <Animated.View style={[{ flex: 1 }, btnAnimStyle]}>
          <AnimatedPressable
            onPress={handleAddToBag}
            className={`h-14 rounded-full flex-row items-center justify-center gap-2.5 shadow-md ${
              justAdded ? 'bg-sage' : 'bg-obsidian'
            }`}
          >
            {justAdded ? (
              <>
                <Check size={18} color="#FFFFFF" strokeWidth={2.8} />
                <Text className="text-xs font-extrabold tracking-widest text-white uppercase">
                  Added to Bag
                </Text>
              </>
            ) : (
              <>
                <ShoppingBag size={18} color="#FFFFFF" />
                <Text className="text-xs font-extrabold tracking-widest text-white uppercase">
                  Add to Bag · {selectedSize}
                </Text>
              </>
            )}
          </AnimatedPressable>
        </Animated.View>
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
                  Atelier Size Guide
                </Text>
                <Text className="text-xs text-ash">
                  Garment measurements in inches · {product.fit}
                </Text>
              </View>
              <AnimatedPressable
                haptic
                onPress={() => setSizeGuideOpen(false)}
                className="w-9 h-9 rounded-full bg-surface-muted items-center justify-center"
              >
                <X size={18} color="#0E0E10" />
              </AnimatedPressable>
            </View>

            <View className="border border-hairline rounded-2xl overflow-hidden">
              <View className="flex-row bg-obsidian px-4 py-2.5">
                <Text className="flex-1 text-[11px] font-bold text-white uppercase">
                  Size
                </Text>
                <Text className="flex-1 text-[11px] font-bold text-white uppercase">
                  Chest
                </Text>
                <Text className="flex-1 text-[11px] font-bold text-white uppercase">
                  Length
                </Text>
                <Text className="flex-1 text-[11px] font-bold text-white uppercase">
                  Shoulder
                </Text>
              </View>
              {[
                ['XS', '42"', '25.5"', '20.5"'],
                ['S', '44"', '26.5"', '21.5"'],
                ['M', '46"', '27.5"', '22.5"'],
                ['L', '48"', '28.5"', '23.5"'],
                ['XL', '50"', '29.5"', '24.5"'],
              ].map((row, idx) => (
                <View
                  key={row[0]}
                  className={`flex-row px-4 py-3 ${
                    idx % 2 === 0 ? 'bg-surface' : 'bg-surface-muted/60'
                  }`}
                >
                  {row.map((cell, cIdx) => (
                    <Text
                      key={cIdx}
                      className={`flex-1 text-xs ${
                        cIdx === 0
                          ? 'font-extrabold text-obsidian'
                          : 'font-medium text-charcoal'
                      }`}
                    >
                      {cell}
                    </Text>
                  ))}
                </View>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
