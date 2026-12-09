import React from 'react';
import { ScrollView, Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { ProductCategory } from '@/types/store';

interface CategoryPillsProps {
  categories: ProductCategory[];
  selected: ProductCategory;
  onSelect: (category: ProductCategory) => void;
}

export function CategoryPills({ categories, selected, onSelect }: CategoryPillsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      className="py-1"
    >
      {categories.map((category) => {
        const isSelected = category === selected;
        return (
          <AnimatedPressable
            key={category}
            haptic
            scaleTo={0.94}
            onPress={() => onSelect(category)}
            className={`px-4 py-2.5 rounded-full flex-row items-center border ${
              isSelected
                ? 'bg-obsidian border-obsidian'
                : 'bg-surface border-hairline'
            }`}
          >
            {isSelected && <View className="w-1.5 h-1.5 rounded-full bg-terracotta mr-2" />}
            <Text
              className={`text-xs font-semibold tracking-wider uppercase ${
                isSelected ? 'text-white' : 'text-charcoal'
              }`}
            >
              {category}
            </Text>
          </AnimatedPressable>
        );
      })}
    </ScrollView>
  );
}
