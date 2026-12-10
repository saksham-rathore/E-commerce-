import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  ChevronRight,
  CreditCard,
  Heart,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
} from 'lucide-react-native';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/components/AppText';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { PROMO_CODES } from '@/data/catalog';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useStore } from '@/store/useStore';
import { useToastStore } from '@/store/useToastStore';
import { formatCurrency } from '@/utils/format';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const orders = useStore((s) => s.orders);
  const wishlist = useStore((s) => s.wishlist);
  const addresses = useStore((s) => s.addresses);
  const applyPromoCode = useStore((s) => s.applyPromoCode);
  const showToast = useToastStore((s) => s.showToast);
  const products = useCatalogStore((s) => s.products);

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <View style={{ paddingTop: insets.top + 8 }} className="flex-1 bg-canvas">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
      >
        {/* Header */}
        <View className="pb-4">
          <Text className="text-[10px] font-bold tracking-[2px] text-ash uppercase">
            YOUR SPACE
          </Text>
          <Text style={{ fontFamily: 'Lastik-Regular', fontSize: 32, lineHeight: 38, color: '#33272A' }}>
            Account
          </Text>
        </View>

        {/* Member Pass Card */}
        <Animated.View
          entering={FadeInDown.duration(360)}
          style={{ backgroundColor: '#F1E8DE', borderLeftWidth: 3, borderLeftColor: '#653B43', padding: 20, marginBottom: 20 }}
          className="relative overflow-hidden"
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3.5">
              <View className="w-12 h-12 bg-terracotta items-center justify-center">
                <Text style={{ fontFamily: 'Geist-Bold', fontSize: 19, color: '#FFF9F1', letterSpacing: -2, marginLeft: -2 }}>SS</Text>
              </View>
              <View>
                <Text className="text-base font-bold text-obsidian">Your collection</Text>
                <Text className="text-xs text-charcoal">
                  The pieces you love, all in one place
                </Text>
              </View>
            </View>
          </View>

          <View className="flex-row mt-5 pt-4 border-t border-hairline">
            <View className="flex-1">
              <Text className="text-lg font-black text-obsidian">{orders.length}</Text>
              <Text className="text-[10px] font-semibold text-ash uppercase tracking-wider">
                Demo orders
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-lg font-black text-obsidian">{wishlist.length}</Text>
              <Text className="text-[10px] font-semibold text-ash uppercase tracking-wider">
                Saved
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-lg font-black text-obsidian">
                {addresses.length}
              </Text>
              <Text className="text-[10px] font-semibold text-ash uppercase tracking-wider">
                Addresses
              </Text>
            </View>
          </View>
        </Animated.View>

        <AnimatedPressable onPress={() => router.push('/seller')} className="bg-surface border-y border-hairline py-4 px-1 mb-5 flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <Store size={20} color="#653B43" />
            <View>
              <Text className="text-sm font-bold text-obsidian">Seller studio</Text>
              <Text className="text-[11px] text-ash mt-0.5">Sign in to add and manage products</Text>
            </View>
          </View>
          <ChevronRight size={18} color="#7B7070" />
        </AnimatedPressable>

        {/* Quick Menu */}
        <View className="bg-surface rounded-sm border border-hairline overflow-hidden mb-5">
          <AnimatedPressable
            haptic
            onPress={() => router.push('/orders')}
            className="p-4 flex-row items-center justify-between border-b border-hairline"
          >
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-sm bg-surface-muted items-center justify-center">
                <Package size={18} color="#33272A" />
              </View>
              <View>
                <Text className="text-sm font-bold text-obsidian">
                  Previous demo orders
                </Text>
                <Text className="text-[11px] text-ash">
                  {orders.length > 0
                    ? `${orders.length} local demo ${orders.length === 1 ? 'entry' : 'entries'}`
                    : 'Verified order history coming with payments'}
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color="#7B7070" />
          </AnimatedPressable>

          <AnimatedPressable
            haptic
            onPress={() => router.push('/(tabs)/discover')}
            className="p-4 flex-row items-center justify-between border-b border-hairline"
          >
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-sm bg-surface-muted items-center justify-center">
                <Heart size={18} color="#A66363" />
              </View>
              <View>
                <Text className="text-sm font-bold text-obsidian">
                  Saved Wardrobe
                </Text>
                <Text className="text-[11px] text-ash">
                  {wishlist.length} curated pieces
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color="#7B7070" />
          </AnimatedPressable>

          <View className="p-4 flex-row items-center justify-between border-b border-hairline">
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-sm bg-surface-muted items-center justify-center">
                <MapPin size={18} color="#33272A" />
              </View>
              <View>
                <Text className="text-sm font-bold text-obsidian">
                  Primary Address
                </Text>
                <Text numberOfLines={1} className="text-[11px] text-ash max-w-[220px]">
                  {addresses.length ? `${addresses[0].street}, ${addresses[0].city}` : 'No address saved'}
                </Text>
              </View>
            </View>
            <ShieldCheck size={16} color="#657A67" />
          </View>

          <View className="p-4 flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-sm bg-surface-muted items-center justify-center">
                <CreditCard size={18} color="#33272A" />
              </View>
              <View>
                <Text className="text-sm font-bold text-obsidian">
                  Online payment options
                </Text>
                <Text className="text-[11px] text-ash">
                  UPI · Cards · Net banking
                </Text>
              </View>
            </View>
            <View className="bg-sage/15 px-2.5 py-1 rounded-full">
              <Text className="text-[10px] font-bold text-sage uppercase">Setup pending</Text>
            </View>
          </View>
        </View>

        {/* Active Promo Vault */}
        <View className="mb-5">
          <View className="flex-row items-center gap-2 mb-2.5">
            <Tag size={14} color="#A66363" />
            <Text className="text-xs font-extrabold uppercase tracking-wider text-obsidian">
              Member Promo Vault
            </Text>
          </View>
          <View className="gap-2.5">
            {PROMO_CODES.map((promo) => (
              <AnimatedPressable
                key={promo.code}
                haptic
                onPress={() => {
                  const res = applyPromoCode(promo.code);
                  showToast(
                    res.ok ? `${promo.code} Activated` : 'Promo Note',
                    res.message
                  );
                }}
                className="bg-surface rounded-sm p-3.5 border border-hairline flex-row items-center justify-between"
              >
                <View>
                  <Text className="text-xs font-black text-terracotta tracking-wider">
                    {promo.code}
                  </Text>
                  <Text className="text-[11px] text-ash mt-0.5">
                    {promo.description}
                  </Text>
                </View>
                <View className="bg-obsidian px-3 py-1.5 rounded-full">
                  <Text className="text-[10px] font-bold text-white uppercase">
                    Apply to Bag
                  </Text>
                </View>
              </AnimatedPressable>
            ))}
          </View>
        </View>

        {/* Saved Wishlist Preview */}
        {wishlistedProducts.length > 0 && (
          <View>
            <Text className="text-xs font-extrabold uppercase tracking-wider text-obsidian mb-2.5">
              Saved Silhouettes
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12 }}
            >
              {wishlistedProducts.map((item) => (
                <AnimatedPressable
                  key={item.id}
                  haptic
                  onPress={() => router.push(`/product/${item.id}`)}
                  className="w-[136px] bg-surface rounded-sm p-2 border border-hairline"
                >
                  <Image
                    source={{ uri: item.images[0] }}
                    style={{ width: '100%', height: 140, borderRadius: 14 }}
                    contentFit="cover"
                  />
                  <Text
                    numberOfLines={1}
                    className="text-xs font-bold text-obsidian mt-2"
                  >
                    {item.name}
                  </Text>
                  <Text className="text-xs font-extrabold text-terracotta mt-0.5">
                    {formatCurrency(item.price)}
                  </Text>
                </AnimatedPressable>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
