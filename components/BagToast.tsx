import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowRight, Check } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { Text } from '@/components/AppText';
import { useToastStore } from '@/store/useToastStore';

export function BagToast() {
  const { visible, sequence, title, subtitle, image, hideToast } = useToastStore();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  if (!visible) return null;
  return <Animated.View
    key={sequence}
    entering={FadeInUp.duration(380).springify().damping(20)}
    exiting={FadeOutUp.duration(220)}
    style={{ top: insets.top + 66, zIndex: 50, left: 14, right: 14, position: 'absolute' }}
  >
    <AnimatedPressable
      onPress={() => { hideToast(); router.push('/(tabs)/bag'); }}
      accessibilityLabel="View bag"
      scaleTo={0.99}
      style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E6E6E6', borderLeftWidth: 3, borderLeftColor: '#9B7544', padding: 11, flexDirection: 'row', alignItems: 'center', shadowColor: '#000000', shadowOpacity: 0.12, shadowRadius: 15, shadowOffset: { width: 0, height: 6 }, elevation: 5 }}
    >
      {image ? <Image source={{ uri: image }} style={{ width: 43, height: 50, backgroundColor: '#F5F5F5' }} contentFit="cover" /> : <View className="w-11 h-12 items-center justify-center"><Check size={20} color="#1A1A1A" /></View>}
      <View className="flex-1 ml-3 mr-2"><View className="flex-row items-center gap-1.5"><Check size={13} color="#9B7544" /><Text className="text-xs font-medium text-obsidian">{title}</Text></View><Text numberOfLines={1} className="text-[11px] text-ash mt-1">{subtitle}</Text></View>
      <View className="items-center"><ArrowRight size={17} color="#1A1A1A" strokeWidth={1.5} /><Text className="text-[10px] text-obsidian mt-1">Bag</Text></View>
    </AnimatedPressable>
  </Animated.View>;
}
