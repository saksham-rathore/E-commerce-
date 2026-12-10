import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowDownUp, Heart, Search, SlidersHorizontal, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { CategoryPills } from '@/components/CategoryPills';
import { DepartmentTabs, DepartmentFilter } from '@/components/DepartmentTabs';
import { ProductCard } from '@/components/ProductCard';
import { CATEGORIES } from '@/data/catalog';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useStore } from '@/store/useStore';
import { useToastStore } from '@/store/useToastStore';
import { Product, ProductCategory } from '@/types/store';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const TRENDING_TERMS = ['Trench', 'Poncho', 'Denim', 'Bag'];

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { category } = useLocalSearchParams<{ category?: ProductCategory }>();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>(category && CATEGORIES.includes(category) ? category : 'All');
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentFilter>('All');
  React.useEffect(() => {
    if (category && CATEGORIES.includes(category)) setSelectedCategory(category);
  }, [category]);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [viewTab, setViewTab] = useState<'catalog' | 'saved'>('catalog');

  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToBag = useStore((s) => s.addToBag);
  const showToast = useToastStore((s) => s.showToast);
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
      {/* Header & Segment Switch */}
      <View className="px-5 pb-3 flex-row items-center justify-between">
        <View>
          <Text className="text-[10px] font-bold tracking-[2px] text-ash uppercase">
            THE COLLECTION
          </Text>
          <Text style={{ fontFamily: 'serif', fontSize: 30, color: '#33272A' }}>
            Explore the edit
          </Text>
        </View>

        <View className="flex-row border-b border-hairline">
          <AnimatedPressable
            haptic
            onPress={() => setViewTab('catalog')}
            className={`px-2.5 py-2 border-b-2 ${viewTab === 'catalog' ? 'border-terracotta' : 'border-transparent'}`}
          >
            <Text
              className={`text-xs font-bold ${
                viewTab === 'catalog' ? 'text-obsidian' : 'text-ash'
              }`}
            >
              Catalog
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            haptic
            onPress={() => setViewTab('saved')}
            className={`px-2.5 py-2 border-b-2 flex-row items-center gap-1 ${viewTab === 'saved' ? 'border-terracotta' : 'border-transparent'}`}
          >
            <Heart
              size={12}
              color={viewTab === 'saved' ? '#A66363' : '#7B7070'}
              fill={viewTab === 'saved' ? '#A66363' : 'transparent'}
            />
            <Text
              className={`text-xs font-bold ${
                viewTab === 'saved' ? 'text-obsidian' : 'text-ash'
              }`}
            >
              Saved ({wishlist.length})
            </Text>
          </AnimatedPressable>
        </View>
      </View>

      {/* Search Bar */}
      <View className="px-5 mb-3">
        <View className="flex-row items-center bg-surface px-4 py-3 border-b border-hairline">
          <Search size={18} color="#7B7070" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search pieces, colours, details..."
            placeholderTextColor="#9A98A0"
            className="flex-1 ml-2.5 text-[14px] text-obsidian font-medium"
          />
          {query.length > 0 && (
            <AnimatedPressable
              haptic
              onPress={() => setQuery('')}
              className="w-6 h-6 rounded-full bg-surface-muted items-center justify-center"
            >
              <X size={13} color="#1C1C21" />
            </AnimatedPressable>
          )}
        </View>

        {/* Trending chips */}
        {query.length === 0 && viewTab === 'catalog' && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 6, paddingTop: 10 }}
          >
            <View className="flex-row items-center mr-1">
              <SlidersHorizontal size={12} color="#7B7070" />
              <Text className="text-[11px] font-semibold text-ash ml-1">Trending:</Text>
            </View>
            {TRENDING_TERMS.map((term) => (
              <AnimatedPressable
                key={term}
                haptic
                onPress={() => setQuery(term)}
                className="px-2 py-1 border-b border-hairline"
              >
                <Text className="text-[11px] font-semibold text-charcoal">{term}</Text>
              </AnimatedPressable>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Categories & Sort */}
      <View className="mb-3">
        <DepartmentTabs selected={selectedDepartment} onSelect={setSelectedDepartment} />
        <CategoryPills
          categories={CATEGORIES}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />

        <View className="px-5 mt-3 flex-row items-center justify-between">
          <Text className="text-xs font-semibold text-ash">
            Showing {results.length} {results.length === 1 ? 'piece' : 'pieces'}
          </Text>
          <AnimatedPressable
            haptic
            onPress={cycleSort}
            className="flex-row items-center gap-1.5 px-2 py-1.5 border-b border-hairline"
          >
            <ArrowDownUp size={12} color="#33272A" />
            <Text className="text-[11px] font-bold text-obsidian">
              {sortLabel[sortBy]}
            </Text>
          </AnimatedPressable>
        </View>
      </View>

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
            <View className="w-14 h-14 rounded-full bg-surface-muted items-center justify-center mb-3">
              {viewTab === 'saved' ? (
                <Heart size={24} color="#A66363" />
              ) : (
                <Search size={24} color="#7B7070" />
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
                setViewTab('catalog');
              }}
              className="mt-5 bg-obsidian px-5 py-3 rounded-full"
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
                  onQuickAdd={() => handleQuickAdd(product)}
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
