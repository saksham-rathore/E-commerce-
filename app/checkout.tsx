import { useRouter } from 'expo-router';
import { ArrowLeft, ArrowRight, Building2, CreditCard, MessageCircle, ShieldCheck, Smartphone } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Linking, ScrollView, View } from 'react-native';
import { Text } from '@/components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { calculateBagTotals, useStore } from '@/store/useStore';
import { formatCurrencyExact } from '@/utils/format';
import { bagWhatsAppUrl } from '@/utils/whatsapp';

type OnlineMethod = 'upi' | 'card' | 'netbanking';
const methods = [
  { id: 'upi' as const, title: 'UPI', detail: 'Google Pay, PhonePe, Paytm and UPI apps', icon: Smartphone },
  { id: 'card' as const, title: 'Debit or credit card', detail: 'Cards will be entered in the payment provider’s secure screen', icon: CreditCard },
  { id: 'netbanking' as const, title: 'Net banking', detail: 'Pay through your bank’s secure page', icon: Building2 },
];

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bag = useStore((state) => state.bag);
  const appliedPromo = useStore((state) => state.appliedPromo);
  const expressShipping = useStore((state) => state.expressShipping);
  const totals = calculateBagTotals(bag, appliedPromo, expressShipping);
  const [selected, setSelected] = useState<OnlineMethod>('upi');
  const [opening, setOpening] = useState(false);

  const orderOnWhatsApp = async () => {
    if (opening || bag.length === 0) return;
    setOpening(true);
    try {
      await Linking.openURL(bagWhatsAppUrl(bag, totals.subtotal, totals.shippingFee, totals.total, expressShipping));
    } catch {
      Alert.alert('WhatsApp unavailable', 'Open this store on a device with WhatsApp and try again.');
    } finally {
      setTimeout(() => setOpening(false), 900);
    }
  };

  return (
    <View style={{ paddingTop: insets.top + 8 }} className="flex-1 bg-canvas">
      <View className="px-5 py-3 flex-row items-center gap-4 border-b border-hairline bg-surface">
        <AnimatedPressable onPress={() => router.back()} accessibilityLabel="Back to bag" className="w-9 h-9 items-center justify-center"><ArrowLeft size={21} color="#33272A" /></AnimatedPressable>
        <View><Text className="text-[10px] font-bold tracking-[2px] text-terracotta uppercase">Order review</Text><Text style={{ fontFamily: 'Lastik-Regular', fontSize: 24, lineHeight: 30, color: '#33272A' }}>Payment options</Text></View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 30 }} showsVerticalScrollIndicator={false}>
        {bag.length === 0 ? (
          <View className="py-16 items-center"><Text className="text-lg font-bold text-obsidian">Your bag is empty</Text><AnimatedPressable onPress={() => router.replace('/(tabs)/discover')} className="mt-5 bg-obsidian px-6 py-3"><Text className="text-white font-bold">Browse the collection</Text></AnimatedPressable></View>
        ) : (
          <>
            <Text className="text-[10px] font-bold tracking-[2px] text-terracotta uppercase">Your order</Text>
            <View className="mt-3 border-t border-hairline">
              {bag.map((item) => <View key={item.key} className="py-3 border-b border-hairline flex-row justify-between gap-3"><View className="flex-1"><Text className="text-sm font-semibold text-obsidian" numberOfLines={1}>{item.name}</Text><Text className="text-xs text-ash">Size {item.size} · {item.color.name} · Qty {item.quantity}</Text><Text className="text-[11px] text-ash mt-1">{item.returnEligible === false ? 'Final sale' : '3-day returns'}</Text></View><Text className="text-sm font-semibold text-obsidian">{formatCurrencyExact(item.price * item.quantity)}</Text></View>)}
            </View>
            <View className="mt-4 gap-2">
              <View className="flex-row justify-between"><Text className="text-xs text-ash">Subtotal</Text><Text className="text-xs text-obsidian">{formatCurrencyExact(totals.subtotal)}</Text></View>
              {totals.discount > 0 && <View className="flex-row justify-between"><Text className="text-xs text-sage">Discount</Text><Text className="text-xs text-sage">−{formatCurrencyExact(totals.discount)}</Text></View>}
              <View className="flex-row justify-between"><Text className="text-xs text-ash">Delivery</Text><Text className="text-xs text-obsidian">{totals.shippingFee === 0 ? 'Free' : formatCurrencyExact(totals.shippingFee)}</Text></View>
              <View className="flex-row justify-between pt-3 mt-2 border-t border-hairline"><Text className="text-base font-bold text-obsidian">Total</Text><Text className="text-lg font-bold text-obsidian">{formatCurrencyExact(totals.total)}</Text></View>
            </View>

            <View className="mt-9 mb-3"><Text className="text-[10px] font-bold tracking-[2px] text-terracotta uppercase">Pay online</Text><Text style={{ fontFamily: 'Lastik-Regular', fontSize: 26, lineHeight: 32, color: '#33272A', marginTop: 3 }}>Choose how you’ll pay.</Text></View>
            {methods.map(({ id, title, detail, icon: Icon }) => <AnimatedPressable key={id} onPress={() => setSelected(id)} accessibilityLabel={`Select ${title}`} className={`py-4 border-b border-hairline flex-row items-center gap-3 ${selected === id ? 'bg-surface' : ''}`}>
              <Icon size={22} color={selected === id ? '#653B43' : '#7B7070'} />
              <View className="flex-1"><Text className="text-sm font-semibold text-obsidian">{title}</Text><Text className="text-xs text-ash mt-0.5">{detail}</Text></View>
              <View className={`w-5 h-5 rounded-full border-2 items-center justify-center ${selected === id ? 'border-terracotta' : 'border-hairline'}`}>{selected === id && <View className="w-2.5 h-2.5 rounded-full bg-terracotta" />}</View>
            </AnimatedPressable>)}

            <View className="mt-6 flex-row items-start gap-3 border-l-2 border-terracotta pl-4 py-1"><ShieldCheck size={18} color="#653B43" /><Text className="flex-1 text-xs text-charcoal leading-5">Online payment is awaiting gateway setup. No card, UPI or bank details are collected here, and no payment can be marked successful yet.</Text></View>
            <AnimatedPressable disabled accessibilityLabel="Secure payment unavailable until gateway setup" className="mt-7 h-14 bg-surface-muted border border-hairline flex-row items-center justify-center gap-2"><Text className="text-sm font-bold text-ash">Secure payment coming soon</Text></AnimatedPressable>
            <AnimatedPressable onPress={orderOnWhatsApp} disabled={opening} className="mt-3 h-14 bg-obsidian flex-row items-center justify-center gap-2"><MessageCircle size={17} color="#FFF9F1" /><Text className="text-sm font-bold text-white">{opening ? 'Opening WhatsApp…' : 'Order through WhatsApp'}</Text><ArrowRight size={17} color="#FFF9F1" /></AnimatedPressable>
            <Text className="text-[11px] text-ash text-center mt-3">You’ll review and send the order message in WhatsApp.</Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}
