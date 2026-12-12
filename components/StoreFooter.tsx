import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/AppText';

export function StoreFooter() {
  return (
    <View className="px-5 pt-9 pb-10 border-t border-hairline bg-white">
      <Text className="text-[10px] tracking-[2px] text-ash uppercase">Visit our store</Text>
      <Text className="text-base text-obsidian mt-3">SS Collections</Text>
      <Text className="text-xs text-charcoal leading-5 mt-4">
        Main Market, near Guru Mandir{'\n'}
        Inside the main gate{'\n'}
        Isagarh, District Ashok Nagar{'\n'}
        Madhya Pradesh, India
      </Text>
    </View>
  );
}
