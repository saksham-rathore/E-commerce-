import { Image } from 'expo-image';
import { Heart, Plus, Star } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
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
        <View className="relative rounded-3xl overflow-hidden bg-surface-muted border border-hairline">
          <Image
            source={{ uri: product.images[0] }}
            style={{ width: '100%', aspectRatio: 0.78 }}
            contentFit="cover"
            transition={280}
          />

          {product.badge && (
            <View className="absolute top-2.5 left-2.5 bg-obsidian/90 px-2.5 py-1 rounded-full">
              <Text className="text-[9px] font-bold tracking-widest text-white uppercase">
                {product.badge}
              </Text>
            </View>
          )}

          <AnimatedPressable
            onPress={handleHeart}
            hitSlop={10}
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-surface/90 items-center justify-center border border-hairline"
          >
            <Animated.View style={heartAnimStyle}>
              <Heart
                size={15}
                color={isWishlisted ? '#C85A32' : '#1C1C21'}
                fill={isWishlisted ? '#C85A32' : 'transparent'}
                strokeWidth={2}
              />
            </Animated.View>
          </AnimatedPressable>

          <AnimatedPressable
            onPress={handleQuickAdd}
            hitSlop={8}
            className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-obsidian items-center justify-center shadow-sm"
          >
            <Animated.View style={plusAnimStyle}>
              <Plus size={16} color="#FFFFFF" strokeWidth={2.5} />
            </Animated.View>
          </AnimatedPressable>
        </View>

        <View className="pt-2.5 px-0.5">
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
            <View className="flex-row items-center gap-0.5">
              <Star size={10} color="#C99E48" fill="#C99E48" />
              <Text className="text-[11px] font-semibold text-charcoal">
                {product.rating.toFixed(1)}
              </Text>
            </View>
          </View>

          <Text
            numberOfLines={1}
            className="text-[13px] font-semibold text-obsidian tracking-tight"
          >
            {product.name}
          </Text>
          <Text numberOfLines={1} className="text-[11px] text-ash mt-0.5">
            {product.subtitle}
          </Text>

          <View className="flex-row items-center gap-1.5 mt-1.5">
            <Text className="text-[14px] font-bold text-obsidian">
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
