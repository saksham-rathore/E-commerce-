import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowUpRight, Search, ShoppingBag, Sparkles, Tag } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Dimensions, NativeScrollEvent, NativeSyntheticEvent, ScrollView, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  FadeIn,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedBadgeCount } from '@/components/AnimatedBadgeCount';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { CategoryPills } from '@/components/CategoryPills';
import { ProductCard } from '@/components/ProductCard';
import { CATEGORIES, EDITORIAL_COLLECTIONS, PRODUCTS } from '@/data/catalog';
import { useStore } from '@/store/useStore';
import { useToastStore } from '@/store/useToastStore';
import { Product, ProductCategory } from '@/types/store';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = 410;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [heroIndex, setHeroIndex] = useState(0);

  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToBag = useStore((s) => s.addToBag);
  const bagCount = useStore((s) => s.bag.reduce((sum, i) => sum + i.quantity, 0));
  const showToast = useToastStore((s) => s.showToast);

  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const stickyHeaderStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [80, 180], [0, 1], Extrapolation.CLAMP);
    return {
      opacity,
    };
  });

  const heroParallaxStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollY.value,
      [-120, 0, HERO_HEIGHT],
      [-60, 0, 90],
      Extrapolation.CLAMP
    );
    const scale = interpolate(scrollY.value, [-120, 0], [1.14, 1], Extrapolation.CLAMP);
    return {
      transform: [{ translateY }, { scale }],
    };
  });

  const featuredProducts = useMemo(
    () => PRODUCTS.filter((p) => p.featured),
    []
  );

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  // Build 2-column pairs for crisp grid
  const productRows = useMemo(() => {
    const rows: Product[][] = [];
    for (let i = 0; i < filteredProducts.length; i += 2) {
      rows.push(filteredProducts.slice(i, i + 2));
    }
    return rows;
  }, [filteredProducts]);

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

  const handleHeroMomentum = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setHeroIndex(idx);
  };

  return (
    <View className="flex-1 bg-canvas">
      {/* Animated Floating Top Bar */}
      <View
        style={{ paddingTop: insets.top + 8 }}
        className="absolute top-0 left-0 right-0 z-30 px-5 pb-3 flex-row items-center justify-between"
      >
        <Animated.View
          style={stickyHeaderStyle}
          className="absolute inset-0 bg-canvas/95 border-b border-hairline"
          pointerEvents="none"
        />

        <View className="flex-row items-center gap-2 z-10">
          <View className="w-8 h-8 rounded-full bg-obsidian items-center justify-center">
            <Text className="text-white font-black text-xs tracking-tighter">KV</Text>
          </View>
          <View>
            <Text className="text-[15px] font-black tracking-[2.4px] text-obsidian">
              KOVA
            </Text>
            <Text className="text-[9px] font-semibold tracking-[1.8px] text-ash -mt-0.5">
              STUDIO ATELIER
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-2.5 z-10">
          <AnimatedPressable
            haptic
            onPress={() => router.push('/(tabs)/discover')}
            className="w-10 h-10 rounded-full bg-surface/90 border border-hairline items-center justify-center"
          >
            <Search size={18} color="#0E0E10" />
          </AnimatedPressable>

          <AnimatedPressable
            haptic
            onPress={() => router.push('/(tabs)/bag')}
            className="relative w-10 h-10 rounded-full bg-surface/90 border border-hairline items-center justify-center"
          >
            <ShoppingBag size={18} color="#0E0E10" />
            <AnimatedBadgeCount count={bagCount} />
          </AnimatedPressable>
        </View>
      </View>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Parallax Editorial Carousel Hero */}
        <View style={{ height: HERO_HEIGHT }} className="overflow-hidden bg-obsidian">
          <Animated.View style={[{ flex: 1 }, heroParallaxStyle]}>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleHeroMomentum}
            >
              {EDITORIAL_COLLECTIONS.map((col) => (
                <View
                  key={col.id}
                  style={{ width: SCREEN_WIDTH, height: HERO_HEIGHT }}
                  className="relative"
                >
                  <Image
                    source={{ uri: col.image }}
                    style={{ width: '100%', height: '100%' }}
                    contentFit="cover"
                    transition={300}
                  />
                  <LinearGradient
                    colors={['rgba(14,14,16,0.18)', 'rgba(14,14,16,0.28)', 'rgba(14,14,16,0.9)']}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      justifyContent: 'flex-end',
                      paddingHorizontal: 22,
                      paddingBottom: 34,
                    }}
                  >
                    <View className="flex-row items-center gap-1.5 mb-2">
                      <Sparkles size={12} color="#C99E48" />
                      <Text className="text-[10px] font-bold tracking-[2.4px] text-white/80 uppercase">
                        {col.eyebrow}
                      </Text>
                    </View>

                    <Text className="text-[32px] font-black leading-[34px] text-white tracking-tight">
                      {col.title}
                    </Text>

                    <Text className="text-[13px] text-white/80 mt-2 leading-[18px] max-w-[300px]">
                      {col.subtitle}
                    </Text>

                    <View className="flex-row items-center justify-between mt-4">
                      <AnimatedPressable
                        haptic
                        onPress={() => setSelectedCategory(col.category)}
                        className="bg-white px-5 py-3 rounded-full flex-row items-center gap-2"
                      >
                        <Text className="text-xs font-extrabold tracking-wider text-obsidian uppercase">
                          {col.cta}
                        </Text>
                        <ArrowUpRight size={15} color="#0E0E10" strokeWidth={2.5} />
                      </AnimatedPressable>
                    </View>
                  </LinearGradient>
                </View>
              ))}
            </ScrollView>
          </Animated.View>

          {/* Carousel Dots */}
          <View className="absolute bottom-4 right-5 flex-row items-center gap-1.5">
            {EDITORIAL_COLLECTIONS.map((col, idx) => (
              <View
                key={col.id}
                className={`h-1.5 rounded-full ${
                  idx === heroIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/40'
                }`}
              />
            ))}
          </View>
        </View>

        {/* Promo Ticker Bar */}
        <Animated.View
          entering={FadeIn.duration(400)}
          className="mx-5 -mt-4 mb-4 bg-obsidian rounded-2xl px-4 py-3 flex-row items-center justify-between shadow-md"
        >
          <View className="flex-row items-center gap-2 flex-1">
            <View className="w-7 h-7 rounded-full bg-terracotta/25 items-center justify-center">
              <Tag size={13} color="#C85A32" />
            </View>
            <View className="flex-1">
              <Text className="text-[11px] font-bold text-white tracking-wide">
                CODE <Text className="text-terracotta">KOVA15</Text> · 15% OFF YOUR BAG
              </Text>
              <Text className="text-[10px] text-white/60">
                Plus complimentary courier shipping over $200
              </Text>
            </View>
          </View>
          <AnimatedPressable
            haptic
            onPress={() => router.push('/(tabs)/bag')}
            className="bg-white/10 px-3 py-1.5 rounded-full"
          >
            <Text className="text-[10px] font-bold text-white uppercase tracking-wider">
              Apply
            </Text>
          </AnimatedPressable>
        </Animated.View>

        {/* Featured Horizontal Drop */}
        <View className="mt-2 mb-5">
          <View className="px-5 flex-row items-end justify-between mb-3">
            <View>
              <Text className="text-[10px] font-bold tracking-[2px] text-terracotta uppercase">
                CURATED CAPSULE
              </Text>
              <Text className="text-[20px] font-extrabold text-obsidian tracking-tight mt-0.5">
                Signature Drops
              </Text>
            </View>
            <AnimatedPressable
              onPress={() => router.push('/(tabs)/discover')}
              className="flex-row items-center gap-1"
            >
              <Text className="text-xs font-semibold text-ash">View all</Text>
              <ArrowUpRight size={14} color="#6F6E75" />
            </AnimatedPressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
          >
            {featuredProducts.map((product, idx) => (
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

        {/* Category Filter Strip */}
        <View className="mb-4">
          <View className="px-5 mb-2.5 flex-row items-center justify-between">
            <Text className="text-[20px] font-extrabold text-obsidian tracking-tight">
              Browse Archive
            </Text>
            <Text className="text-xs font-semibold text-ash">
              {filteredProducts.length} pieces
            </Text>
          </View>
          <CategoryPills
            categories={CATEGORIES}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </View>

        {/* 2-Column Product Grid */}
        <View className="px-5 gap-5">
          {productRows.map((row, rowIdx) => (
            <View key={row.map((p) => p.id).join('-')} className="flex-row gap-3.5">
              {row.map((product, colIdx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={rowIdx * 2 + colIdx}
                  isWishlisted={wishlist.includes(product.id)}
                  onPress={() => router.push(`/product/${product.id}`)}
                  onToggleWishlist={() => toggleWishlist(product.id)}
                  onQuickAdd={() => handleQuickAdd(product)}
                />
              ))}
              {row.length === 1 && <View className="flex-1" />}
            </View>
          ))}
        </View>
      </Animated.ScrollView>
    </View>
  );
}
