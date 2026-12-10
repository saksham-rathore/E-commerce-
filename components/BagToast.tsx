import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowRight, CheckCircle2 } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/AppText';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { useToastStore } from '@/store/useToastStore';

export function BagToast() {
  const { visible, title, subtitle, image, hideToast } = useToastStore();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  if (!visible) return null;

  return (
    <Animated.View
      entering={FadeInUp.springify().damping(18).stiffness(240)}
      exiting={FadeOutUp.duration(220)}
      style={{ top: insets.top + 8 }}
      className="absolute left-4 right-4 z-50"
    >
      <AnimatedPressable
        haptic
        scaleTo={0.97}
        onPress={() => {
          hideToast();
          router.push('/(tabs)/bag');
        }}
        className="bg-obsidian rounded-2xl px-3.5 py-3 flex-row items-center shadow-xl border border-white/10"
      >
        {image ? (
          <Image
            source={{ uri: image }}
            style={{ width: 38, height: 44, borderRadius: 10 }}
            contentFit="cover"
          />
        ) : (
          <View className="w-9 h-9 rounded-xl bg-sage/20 items-center justify-center">
            <CheckCircle2 size={18} color="#4ADE80" />
          </View>
        )}

        <View className="flex-1 ml-3 mr-2">
          <Text numberOfLines={1} className="text-xs font-bold text-white">
            {title}
          </Text>
          <Text numberOfLines={1} className="text-[11px] text-white/70 mt-0.5">
            {subtitle}
          </Text>
        </View>

        <View className="flex-row items-center bg-terracotta px-3 py-1.5 rounded-full gap-1">
          <Text className="text-[11px] font-bold text-white">Bag</Text>
          <ArrowRight size={12} color="#FFFFFF" />
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
}
