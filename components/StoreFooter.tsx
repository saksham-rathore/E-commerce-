import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Text } from '@/components/AppText';

export function StoreFooter() {
  return (
    <View style={{ width: '100%', backgroundColor: '#F8F8F8', borderTopWidth: 1, borderTopColor: '#E6E6E6', paddingHorizontal: 24, paddingTop: 40, paddingBottom: 48 }}>
      <Text style={{ fontSize: 10, letterSpacing: 2, color: '#777777' }}>VISIT OUR STORE</Text>
      <Text style={{ fontSize: 18, fontWeight: '500', color: '#1A1A1A', marginTop: 16 }}>SS Collections</Text>
      <Text style={{ fontSize: 13, fontWeight: '500', lineHeight: 23, color: '#333333', marginTop: 20 }}>
        Main Market, near Guru Mandir{'\n'}
        Inside the main gate{'\n'}
        Isagarh, District Ashok Nagar{'\n'}
        Madhya Pradesh, India
      </Text>
      <Pressable onPress={() => void Linking.openURL('tel:+917999331647')} accessibilityRole="link" accessibilityLabel="Call SS Collections at 7999331647" style={{ alignSelf: 'flex-start', marginTop: 24, borderBottomWidth: 1, borderBottomColor: '#1A1A1A', paddingBottom: 3 }}>
        <Text style={{ fontSize: 13, fontWeight: '500', color: '#1A1A1A' }}>Contact 7999331647</Text>
      </Pressable>
    </View>
  );
}
