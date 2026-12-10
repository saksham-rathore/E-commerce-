import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowRight, Search, ShoppingBag } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Dimensions, NativeScrollEvent, NativeSyntheticEvent, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedBadgeCount } from '@/components/AnimatedBadgeCount';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { BrandMark } from '@/components/BrandMark';
import { CategoryPills } from '@/components/CategoryPills';
import { DepartmentTabs, DepartmentFilter } from '@/components/DepartmentTabs';
import { ProductCard } from '@/components/ProductCard';
import { CATEGORIES, EDITORIAL_COLLECTIONS } from '@/data/catalog';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useStore } from '@/store/useStore';
import { useToastStore } from '@/store/useToastStore';
import { Product, ProductCategory } from '@/types/store';

const width = Math.min(Dimensions.get('window').width, 430);

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentFilter>('All');
  const [heroIndex, setHeroIndex] = useState(0);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToBag = useStore((s) => s.addToBag);
  const bagCount = useStore((s) => s.bag.reduce((sum, item) => sum + item.quantity, 0));
  const showToast = useToastStore((s) => s.showToast);
  const products = useCatalogStore((s) => s.products);
  const filtered = useMemo(() => products.filter((p) =>
    (selectedCategory === 'All' || p.category === selectedCategory) &&
    (selectedDepartment === 'All' || (p.department || 'Girls') === selectedDepartment)
  ), [selectedCategory, selectedDepartment, products]);
  const featured = products.filter((p) => p.featured);
  const rows = useMemo(() => {
    const result: Product[][] = [];
    for (let i = 0; i < filtered.length; i += 2) result.push(filtered.slice(i, i + 2));
    return result;
  }, [filtered]);
  const quickAdd = (product: Product) => {
    const size = product.sizes.includes('M') ? 'M' : product.sizes[0];
    addToBag(product, size, product.colors[0], 1);
    showToast(`Added ${product.name}`, `Size ${size} · ${product.colors[0].name}`, product.images[0]);
  };
  const openEdit = (category: ProductCategory) => router.push({ pathname: '/(tabs)/discover', params: { category } });
  const onHeroScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => setHeroIndex(Math.round(event.nativeEvent.contentOffset.x / width));

  return (
    <View className="flex-1 bg-canvas">
      <View style={{ paddingTop: insets.top + 7 }} className="bg-canvas px-5 pb-3 flex-row items-center justify-between border-b border-hairline">
        <BrandMark compact />
        <View className="flex-row items-center gap-4">
          <AnimatedPressable accessibilityLabel="Search collections" onPress={() => openEdit('All')} hitSlop={10}><Search size={21} color="#33272A" strokeWidth={1.8} /></AnimatedPressable>
          <AnimatedPressable accessibilityLabel="Open bag" onPress={() => router.push('/(tabs)/bag')} hitSlop={10} className="relative">
            <ShoppingBag size={21} color="#33272A" strokeWidth={1.8} /><AnimatedBadgeCount count={bagCount} />
          </AnimatedPressable>
        </View>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 36 }}>
        <View className="px-5 pt-4 pb-4 flex-row items-end justify-between">
          <View>
            <Text className="text-[10px] font-bold tracking-[2px] text-terracotta">A WARDROBE FOR EVERY MOOD</Text>
            <Text style={{ fontFamily: 'serif', fontSize: 31, lineHeight: 35, color: '#33272A', marginTop: 4 }}>Find your next favourite.</Text>
          </View>
        </View>
        <View style={{ height: 418 }}>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onHeroScroll}>
            {EDITORIAL_COLLECTIONS.map((col) => (
              <View key={col.id} style={{ width, height: 418 }} className="bg-surface-muted">
                <Image source={{ uri: col.image }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={300} />
                <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 196, backgroundColor: 'rgba(33,25,27,0.62)' }} />
                <View className="absolute left-6 right-6 bottom-6">
                  <Text className="text-[10px] font-bold tracking-[2px] text-white/80">{col.eyebrow}</Text>
                  <Text style={{ fontFamily: 'serif', fontSize: 37, lineHeight: 39, color: '#FFF9F1', marginTop: 6 }}>{col.title}</Text>
                  <Text className="text-[13px] text-white/90 mt-2 max-w-[290px]">{col.subtitle}</Text>
                  <AnimatedPressable onPress={() => openEdit(col.category)} className="mt-4 bg-canvas self-start px-5 py-3 flex-row items-center gap-3" accessibilityLabel={col.cta}>
                    <Text className="text-[13px] font-bold text-obsidian">{col.cta}</Text><ArrowRight size={16} color="#653B43" />
                  </AnimatedPressable>
                </View>
              </View>
            ))}
          </ScrollView>
          <View className="absolute top-4 right-5 flex-row gap-1.5">
            {EDITORIAL_COLLECTIONS.map((col, index) => <View key={col.id} style={{ width: index === heroIndex ? 22 : 7, height: 3, backgroundColor: index === heroIndex ? '#FFF9F1' : '#FFF9F180' }} />)}
          </View>
        </View>
        <View className="bg-obsidian px-5 py-3 flex-row items-center justify-between">
          <Text className="text-[11px] text-white tracking-wide">A little treat: <Text className="font-bold">SS15</Text> for 15% off</Text>
          <AnimatedPressable onPress={() => router.push('/(tabs)/bag')} className="flex-row items-center gap-1"><Text className="text-[11px] font-bold text-white">Use code</Text><ArrowRight size={13} color="#FFF9F1" /></AnimatedPressable>
        </View>
        <Animated.View entering={FadeInDown.duration(420)} className="mt-8">
          <View className="px-5 flex-row items-end justify-between mb-4">
            <View><Text className="text-[10px] font-bold tracking-[2px] text-terracotta">THE PIECES TO KNOW</Text><Text style={{ fontFamily: 'serif', fontSize: 27, color: '#33272A', marginTop: 2 }}>Loved right now</Text></View>
            <AnimatedPressable onPress={() => openEdit('All')} className="flex-row items-center gap-1 pb-1"><Text className="text-xs font-semibold text-obsidian">Shop all</Text><ArrowRight size={15} color="#653B43" /></AnimatedPressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 13 }}>
            {featured.map((product, index) => <ProductCard key={product.id} product={product} index={index} compact isWishlisted={wishlist.includes(product.id)} onPress={() => router.push(`/product/${product.id}`)} onToggleWishlist={() => toggleWishlist(product.id)} onQuickAdd={() => quickAdd(product)} />)}
          </ScrollView>
        </Animated.View>
        <View className="mt-10 mb-4">
          <View className="px-5 mb-4"><Text className="text-[10px] font-bold tracking-[2px] text-terracotta">EXPLORE THE COLLECTION</Text><Text style={{ fontFamily: 'serif', fontSize: 27, color: '#33272A', marginTop: 2 }}>Made for your days</Text></View>
          <Text className="px-5 mb-2 text-[11px] font-bold tracking-[1.5px] text-ash">SHOP FOR</Text>
          <DepartmentTabs selected={selectedDepartment} onSelect={setSelectedDepartment} />
          <View className="mt-3"><CategoryPills categories={CATEGORIES} selected={selectedCategory} onSelect={setSelectedCategory} /></View>
          <Text className="px-5 mt-3 text-[11px] text-ash">{filtered.length} pieces</Text>
        </View>
        <View className="px-5 gap-7">
          {filtered.length === 0 && <Text className="text-sm text-ash py-8">No pieces in this edit yet. Check back soon.</Text>}
          {rows.map((row, rowIndex) => <View key={row.map((p) => p.id).join('-')} className="flex-row gap-3.5">
            {row.map((product, columnIndex) => <ProductCard key={product.id} product={product} index={rowIndex * 2 + columnIndex} isWishlisted={wishlist.includes(product.id)} onPress={() => router.push(`/product/${product.id}`)} onToggleWishlist={() => toggleWishlist(product.id)} onQuickAdd={() => quickAdd(product)} />)}
            {row.length === 1 && <View className="flex-1" />}
          </View>)}
        </View>
      </ScrollView>
    </View>
  );
}
