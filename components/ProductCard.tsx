import { Image } from 'expo-image';
import { Heart, Ruler } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/AppText';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { Product } from '@/types/store';
import { formatCurrency } from '@/utils/format';
import { triggerMediumHaptic } from '@/utils/haptics';

interface ProductCardProps {
  product: Product;
  index: number;
  isWishlisted: boolean;
  onPress: () => void;
  onToggleWishlist: () => void;
  onQuickAdd: () => void;
  compact?: boolean;
}

export function ProductCard({
  product,
  index,
  isWishlisted,
  onPress,
  onToggleWishlist,
  onQuickAdd,
  compact = false,
}: ProductCardProps) {
  const heartScale = useSharedValue(1);
  const plusScale = useSharedValue(1);

  const heartAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const plusAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: plusScale.value }],
  }));

  const handleHeart = () => {
    triggerMediumHaptic();
    heartScale.value = withSequence(
      withSpring(1.38, { damping: 9, stiffness: 360 }),
      withSpring(1, { damping: 12, stiffness: 260 })
    );
    onToggleWishlist();
  };

  const handleQuickAdd = () => {
    triggerMediumHaptic();
    plusScale.value = withSequence(
      withSpring(0.8, { damping: 10, stiffness: 380 }),
      withSpring(1.15, { damping: 10, stiffness: 320 }),
      withSpring(1, { damping: 14, stiffness: 260 })
    );
    onQuickAdd();
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 6) * 55)
        .duration(420)
        .springify()
        .damping(18)}
      className={compact ? 'w-[172px]' : 'flex-1'}
    >
      <AnimatedPressable scaleTo={0.97} onPress={onPress} className="w-full">
        <View className="relative overflow-hidden bg-surface-muted">
          <Image
            source={{ uri: product.images[0] }}
            style={{ width: '100%', aspectRatio: 0.78 }}
            contentFit="cover"
            transition={280}
          />

          {product.badge && (
            <View className="absolute top-0 left-0 bg-obsidian px-2.5 py-1">
              <Text className="text-[9px] font-bold tracking-widest text-white uppercase">
                {product.badge}
              </Text>
            </View>
          )}

          <AnimatedPressable
            onPress={handleHeart}
            hitSlop={10}
            className="absolute top-2.5 right-2.5 w-9 h-9 bg-surface/95 items-center justify-center"
          >
            <Animated.View style={heartAnimStyle}>
              <Heart
                size={15}
                color={isWishlisted ? '#A66363' : '#33272A'}
                fill={isWishlisted ? '#A66363' : 'transparent'}
                strokeWidth={2}
              />
            </Animated.View>
          </AnimatedPressable>

          <AnimatedPressable
            onPress={handleQuickAdd}
            hitSlop={8}
            accessibilityLabel="Choose size and colour"
            className="absolute bottom-2.5 right-2.5 w-10 h-10 bg-obsidian items-center justify-center"
          >
            <Animated.View style={plusAnimStyle}>
              <Ruler size={17} color="#FFFFFF" strokeWidth={2} />
            </Animated.View>
          </AnimatedPressable>
        </View>

        <View className="pt-2.5">
          <View className="flex-row items-center justify-between mb-1">
            <View className="flex-row items-center gap-1">
              {product.colors.slice(0, 3).map((color) => (
                <View
                  key={color.name}
                  style={{ backgroundColor: color.hex }}
                  className="w-2.5 h-2.5 rounded-full border border-black/15"
                />
              ))}
              {product.colors.length > 3 && (
                <Text className="text-[10px] text-ash ml-0.5">
                  +{product.colors.length - 3}
                </Text>
              )}
            </View>
            <Text className="text-[10px] text-ash">{product.department || 'Girls'} · {product.category}</Text>
          </View>

          <Text
            numberOfLines={1}
            className="text-[14px] font-semibold text-obsidian"
          >
            {product.name}
          </Text>
          <Text numberOfLines={1} className="text-[11px] text-ash mt-1">
            {product.subtitle}
          </Text>

          <View className="flex-row items-center gap-1.5 mt-2">
            <Text className="text-[10px] text-ash">From</Text>
            <Text className="text-[14px] font-semibold text-obsidian">
              {formatCurrency(product.price)}
            </Text>
            {product.originalPrice && (
              <Text className="text-[12px] text-ash line-through">
                {formatCurrency(product.originalPrice)}
              </Text>
            )}
          </View>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
}
