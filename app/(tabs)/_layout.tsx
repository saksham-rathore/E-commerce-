import { Tabs } from 'expo-router';
import { Compass, ShoppingBag, Sparkles, User } from 'lucide-react-native';
import React from 'react';
import { Platform, View } from 'react-native';

import { AnimatedBadgeCount } from '@/components/AnimatedBadgeCount';
import { useStore } from '@/store/useStore';

export default function TabLayout() {
  const bagCount = useStore((state) =>
    state.bag.reduce((sum, item) => sum + item.quantity, 0)
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#0E0E10',
        tabBarInactiveTintColor: '#8B8990',
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          letterSpacing: 0.6,
          textTransform: 'uppercase',
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E7E3DC',
          height: Platform.OS === 'android' ? 68 : 84,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'android' ? 10 : 26,
          elevation: 16,
          shadowColor: '#0E0E10',
          shadowOpacity: 0.06,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: -4 },
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Atelier',
          tabBarIcon: ({ color, focused }) => (
            <View className="items-center justify-center">
              <Sparkles
                size={21}
                color={color}
                strokeWidth={focused ? 2.4 : 1.9}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, focused }) => (
            <View className="items-center justify-center">
              <Compass
                size={21}
                color={color}
                strokeWidth={focused ? 2.4 : 1.9}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="bag"
        options={{
          title: 'Bag',
          tabBarIcon: ({ color, focused }) => (
            <View className="relative items-center justify-center">
              <ShoppingBag
                size={21}
                color={color}
                strokeWidth={focused ? 2.4 : 1.9}
              />
              <AnimatedBadgeCount count={bagCount} active={focused} />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Account',
          tabBarIcon: ({ color, focused }) => (
            <View className="items-center justify-center">
              <User
                size={21}
                color={color}
                strokeWidth={focused ? 2.4 : 1.9}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
