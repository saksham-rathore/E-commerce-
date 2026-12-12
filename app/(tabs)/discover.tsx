import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowDownUp, Heart, Search, SlidersHorizontal, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text, TextInput } from '@/components/AppText';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { CategoryPills } from '@/components/CategoryPills';
import { DepartmentTabs, DepartmentFilter } from '@/components/DepartmentTabs';
import { ProductCard } from '@/components/ProductCard';
import { CATEGORIES } from '@/data/catalog';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useStore } from '@/store/useStore';
import { Product, ProductCategory } from '@/types/store';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { category, department } = useLocalSearchParams<{ category?: ProductCategory; department?: DepartmentFilter }>();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>(category && CATEGORIES.includes(category) ? category : 'All');
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentFilter>(department || 'All');
  React.useEffect(() => {
    if (category && CATEGORIES.includes(category)) setSelectedCategory(category);
  }, [category]);
  React.useEffect(() => {
    if (department) setSelectedDepartment(department);
  }, [department]);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [viewTab, setViewTab] = useState<'catalog' | 'saved'>('catalog');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const products = useCatalogStore((s) => s.products);

  const cycleSort = () => {
    const order: SortOption[] = ['featured', 'price-asc', 'price-desc', 'rating'];
    const next = order[(order.indexOf(sortBy) + 1) % order.length];
    setSortBy(next);
  };

  const sortLabel: Record<SortOption, string> = {
    featured: 'Featured',
    'price-asc': 'Price: Low → High',
    'price-desc': 'Price: High → Low',
    rating: 'Top Rated',
  };

  const results = useMemo(() => {
    const base =
      viewTab === 'saved'
        ? products.filter((p) => wishlist.includes(p.id))
        : products;

    const filtered = base.filter((p) => {
      const catMatch =
        selectedCategory === 'All' || p.category === selectedCategory;
      if (!catMatch) return false;
      if (selectedDepartment !== 'All' && (p.department || 'Girls') !== selectedDepartment) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [viewTab, wishlist, selectedCategory, selectedDepartment, query, sortBy, products]);

  const rows = useMemo(() => {
    const pairs: Product[][] = [];
    for (let i = 0; i < results.length; i += 2) {
      pairs.push(results.slice(i, i + 2));
    }
    return pairs;
  }, [results]);


  return (
    <View style={{ paddingTop: insets.top + 8 }} className="flex-1 bg-canvas">
      <View className="px-5 pt-3 pb-4">
        <View>
          <Text className="text-[10px] font-bold tracking-[2.5px] text-terracotta uppercase">
            THE FULL EDIT
          </Text>
          <Text style={{ fontFamily: 'Lastik-Regular', fontSize: 38, lineHeight: 44, color: '#1A1A1A', marginTop: 4 }}>
            Find your piece.
          </Text>
        </View>
      </View>

      <View className="px-5 mb-3">
        <View className="flex-row items-center px-4 h-12 border border-hairline bg-surface">
          <Search size={18} color="#777777" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search clothing"
            placeholderTextColor="#777777"
            className="flex-1 ml-2.5 text-[14px] text-obsidian"
          />
          {query.length > 0 && (
            <AnimatedPressable
              haptic
              onPress={() => setQuery('')}
              className="w-7 h-7 items-center justify-center"
            >
              <X size={13} color="#1C1C21" />
            </AnimatedPressable>
          )}
        </View>

      </View>

      <View className="border-b border-hairline">
        <DepartmentTabs selected={selectedDepartment} onSelect={setSelectedDepartment} />
      </View>
      <View className="px-5 py-3 flex-row items-center justify-between border-b border-hairline">
        <AnimatedPressable onPress={() => setFiltersOpen((open) => !open)} accessibilityLabel="Filter categories" className="flex-row items-center gap-2 py-1">
          <SlidersHorizontal size={16} color="#1A1A1A" />
          <Text className="text-xs font-semibold text-obsidian">Filters{selectedCategory !== 'All' ? ' · 1' : ''}</Text>
        </AnimatedPressable>
        <AnimatedPressable onPress={() => setViewTab(viewTab === 'saved' ? 'catalog' : 'saved')} accessibilityLabel="Toggle saved products" className="flex-row items-center gap-2 py-1">
          <Heart size={16} color={viewTab === 'saved' ? '#9B7544' : '#1A1A1A'} fill={viewTab === 'saved' ? '#9B7544' : 'transparent'} />
          <Text className="text-xs font-semibold text-obsidian">{viewTab === 'saved' ? 'All pieces' : `Saved (${wishlist.length})`}</Text>
        </AnimatedPressable>
        <AnimatedPressable onPress={cycleSort} accessibilityLabel="Change sort order" className="flex-row items-center gap-2 py-1">
          <ArrowDownUp size={15} color="#1A1A1A" />
          <Text className="text-xs font-semibold text-obsidian">Sort</Text>
        </AnimatedPressable>
      </View>
      {filtersOpen && <View className="py-4 border-b border-hairline"><Text className="px-5 text-[10px] tracking-[1.5px] font-bold text-ash mb-2">CATEGORY</Text><CategoryPills categories={CATEGORIES} selected={selectedCategory} onSelect={(value) => { setSelectedCategory(value); setFiltersOpen(false); }} /></View>}
      <View className="px-5 py-3 flex-row justify-between"><Text className="text-xs text-ash">{results.length} {results.length === 1 ? 'piece' : 'pieces'}{viewTab === 'saved' ? ' saved' : ''}</Text><Text className="text-xs text-ash">{sortLabel[sortBy]}</Text></View>

      {/* Results Grid */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, gap: 18 }}
      >
        {rows.length === 0 ? (
          <Animated.View
            entering={FadeInDown.duration(350)}
            className="items-center justify-center py-16 px-6 border-t border-hairline mt-2"
          >
            <View className="w-14 h-14 items-center justify-center mb-3">
              {viewTab === 'saved' ? (
                <Heart size={24} color="#9B7544" />
              ) : (
                <Search size={24} color="#777777" />
              )}
            </View>
            <Text className="text-base font-bold text-obsidian text-center">
              {viewTab === 'saved'
                ? 'Your saved wardrobe is empty'
                : 'No pieces match your filter'}
            </Text>
            <Text className="text-xs text-ash text-center mt-1.5 leading-5">
              {viewTab === 'saved'
                ? 'Tap the heart on any garment to curate your personal lookbook.'
                : 'Try clearing your search or switching back to All categories.'}
            </Text>
            <AnimatedPressable
              haptic
              onPress={() => {
                setQuery('');
                setSelectedCategory('All');
                setSelectedDepartment('All');
                setViewTab('catalog');
              }}
              className="mt-5 bg-obsidian px-5 py-3"
            >
              <Text className="text-xs font-bold text-white uppercase tracking-wider">
                Explore All Pieces
              </Text>
            </AnimatedPressable>
          </Animated.View>
        ) : (
          rows.map((row, rIdx) => (
            <View key={row.map((p) => p.id).join('-')} className="flex-row gap-3.5">
              {row.map((product, cIdx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={rIdx * 2 + cIdx}
                  isWishlisted={wishlist.includes(product.id)}
                  onPress={() => router.push(`/product/${product.id}`)}
                  onToggleWishlist={() => toggleWishlist(product.id)}
                />
              ))}
              {row.length === 1 && <View className="flex-1" />}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
