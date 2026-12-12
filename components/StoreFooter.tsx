import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Text } from '@/components/AppText';

export function StoreFooter() {
  return (
    <View style={{ width: '100%', minHeight: 280, backgroundColor: '#F8F8F8', borderTopWidth: 1, borderTopColor: '#E6E6E6', paddingHorizontal: 24, paddingVertical: 44, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 10, letterSpacing: 1.8, color: '#777777', textAlign: 'center' }}>VISIT OUR STORE</Text>
      <Text style={{ fontSize: 19, fontWeight: '500', color: '#1A1A1A', textAlign: 'center', marginTop: 13 }}>SS Collections</Text>
      <Text style={{ fontSize: 13, fontWeight: '500', lineHeight: 23, color: '#333333', textAlign: 'center', marginTop: 18 }}>
        Main Market, near Guru Mandir{'\n'}
        Inside the main gate, Isagarh{'\n'}
        District Ashok Nagar, Madhya Pradesh
      </Text>
      <Pressable onPress={() => void Linking.openURL('tel:+917999331647')} accessibilityRole="link" accessibilityLabel="Call SS Collections at 7999331647" style={{ marginTop: 22, borderBottomWidth: 1, borderBottomColor: '#1A1A1A', paddingBottom: 3 }}>
        <Text style={{ fontSize: 13, fontWeight: '500', color: '#1A1A1A' }}>Call 7999331647</Text>
      </Pressable>
    </View>
  );
}
