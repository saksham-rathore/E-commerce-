import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/AppText';
import Svg, { Path, Rect } from 'react-native-svg';

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <View className="flex-row items-center">
      <Svg width={compact ? 34 : 42} height={compact ? 34 : 42} viewBox="0 0 42 42" accessibilityLabel="SS girls collections logo">
        <Rect width="42" height="42" fill="#653B43" />
        <Path d="M19 10 C15 7 7 9 7 15 C7 21 19 19 19 26 C19 33 10 35 6 30" fill="none" stroke="#FFF9F1" strokeWidth="3.3" strokeLinecap="round" />
        <Path d="M35 10 C31 7 23 9 23 15 C23 21 35 19 35 26 C35 33 26 35 22 30" fill="none" stroke="#FFF9F1" strokeWidth="3.3" strokeLinecap="round" />
        <Rect x="36" y="35" width="4" height="4" fill="#D99678" />
      </Svg>
      <View style={{ marginLeft: 9 }}>
        <Text style={{ color: '#33272A', fontSize: compact ? 13 : 15, fontFamily: 'Geist-SemiBold', lineHeight: compact ? 16 : 18 }}>SS girls</Text>
        <Text style={{ color: '#A66363', fontSize: compact ? 8 : 9, fontWeight: '700', letterSpacing: 2.1, textTransform: 'uppercase' }}>collections</Text>
      </View>
    </View>
  );
}
