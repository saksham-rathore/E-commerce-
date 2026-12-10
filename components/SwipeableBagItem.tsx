import { Image } from 'expo-image';
import { Minus, Plus, Trash2 } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/AppText';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  FadeInRight,
  FadeOutLeft,
  LinearTransition,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { BagItem } from '@/types/store';
import { formatCurrency } from '@/utils/format';
import { triggerLightHaptic, triggerMediumHaptic } from '@/utils/haptics';

interface SwipeableBagItemProps {
  item: BagItem;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
  onPressProduct: () => void;
}

const SWIPE_DELETE_THRESHOLD = -86;

export function SwipeableBagItem({
  item,
  onIncrement,
  onDecrement,
  onRemove,
  onPressProduct,
}: SwipeableBagItemProps) {
  const translateX = useSharedValue(0);

  const triggerRemove = () => {
    triggerMediumHaptic();
    onRemove();
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-10, 10])
    .onUpdate((e) => {
      // Allow smooth swipe to left only
      if (e.translationX <= 0) {
        translateX.value = Math.max(-120, e.translationX);
      } else {
        translateX.value = Math.min(18, e.translationX * 0.25);
      }
    })
    .onEnd(() => {
      if (translateX.value < SWIPE_DELETE_THRESHOLD) {
        translateX.value = withSpring(-360, { damping: 18, stiffness: 200 });
        runOnJS(triggerRemove)();
      } else {
        translateX.value = withSpring(0, { damping: 18, stiffness: 240 });
      }
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const trashRevealStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.abs(translateX.value) / 64),
    transform: [{ scale: Math.min(1.1, 0.75 + Math.abs(translateX.value) / 220) }],
  }));

  return (
    <Animated.View
      entering={FadeInRight.duration(300).springify()}
      exiting={FadeOutLeft.duration(240)}
      layout={LinearTransition.springify().damping(18)}
      className="relative mb-3"
    >
      {/* Underlying delete reveal */}
      <View className="absolute inset-0 rounded-sm bg-terracotta items-end justify-center pr-6">
        <Animated.View style={trashRevealStyle} className="items-center">
          <Trash2 size={20} color="#FFFFFF" />
          <Text className="text-[10px] font-bold text-white uppercase tracking-wider mt-1">
            Remove
          </Text>
        </Animated.View>
      </View>

      <GestureDetector gesture={pan}>
        <Animated.View
          style={cardStyle}
          className="bg-surface rounded-sm p-3.5 border border-hairline flex-row items-center"
        >
          <AnimatedPressable onPress={onPressProduct} scaleTo={0.97}>
            <Image
              source={{ uri: item.image }}
              style={{ width: 88, height: 108, borderRadius: 18 }}
              contentFit="cover"
              transition={220}
            />
          </AnimatedPressable>

          <View className="flex-1 ml-3.5 justify-between min-h-[104px]">
            <View>
              <View className="flex-row items-start justify-between gap-2">
                <Text
                  numberOfLines={1}
                  className="flex-1 text-[14px] font-bold text-obsidian"
                >
                  {item.name}
                </Text>
                <AnimatedPressable
                  onPress={() => {
                    triggerLightHaptic();
                    onRemove();
                  }}
                  hitSlop={10}
                >
                  <Trash2 size={15} color="#7B7070" />
                </AnimatedPressable>
              </View>

              <Text numberOfLines={1} className="text-[11px] text-ash mt-0.5">
                {item.subtitle}
              </Text>
              <Text className="text-[11px] text-ash mt-0.5">Delivery {item.deliveryCharge === 0 ? 'free' : formatCurrency(item.deliveryCharge ?? 99)} · {item.returnEligible === false ? 'Final sale' : '3-day returns'}</Text>

              <View className="flex-row items-center gap-2 mt-2">
                <View className="flex-row items-center gap-1.5 bg-surface-muted px-2.5 py-1 rounded-full">
                  <View
                    style={{ backgroundColor: item.color.hex }}
                    className="w-2.5 h-2.5 rounded-full border border-black/15"
                  />
                  <Text className="text-[11px] font-medium text-charcoal">
                    {item.color.name}
                  </Text>
                </View>

                <View className="bg-surface-muted px-2.5 py-1 rounded-full">
                  <Text className="text-[11px] font-semibold text-charcoal">
                    Size {item.size}
                  </Text>
                </View>
              </View>
            </View>

            <View className="flex-row items-center justify-between mt-3">
              <Text className="text-[15px] font-bold text-obsidian">
                {formatCurrency(item.price * item.quantity)}
              </Text>

              <View className="flex-row items-center bg-surface-muted rounded-full p-1 border border-hairline">
                <AnimatedPressable
                  haptic
                  scaleTo={0.86}
                  onPress={onDecrement}
                  className="w-7 h-7 rounded-full bg-surface items-center justify-center"
                >
                  <Minus size={13} color="#33272A" strokeWidth={2.4} />
                </AnimatedPressable>

                <Text className="w-8 text-center text-[13px] font-bold text-obsidian">
                  {item.quantity}
                </Text>

                <AnimatedPressable
                  haptic
                  scaleTo={0.86}
                  onPress={onIncrement}
                  className="w-7 h-7 rounded-full bg-obsidian items-center justify-center"
                >
                  <Plus size={13} color="#FFFFFF" strokeWidth={2.4} />
                </AnimatedPressable>
              </View>
            </View>
          </View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}
