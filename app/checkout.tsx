import { useRouter } from 'expo-router';
import { ArrowLeft, ArrowRight } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { EditorialIcon } from '@/components/EditorialIcon';
import { StoreFooter } from '@/components/StoreFooter';
import { Text, TextInput } from '@/components/AppText';
import { calculateBagTotals, useStore } from '@/store/useStore';
import { formatCurrencyExact } from '@/utils/format';
import { bagWhatsAppUrl } from '@/utils/whatsapp';

type AddressField = 'fullName' | 'phone' | 'street' | 'city' | 'state' | 'postalCode';
const fields: { key: AddressField; label: string; placeholder: string; keyboardType?: 'phone-pad' | 'number-pad' }[] = [
  { key: 'fullName', label: 'Full name', placeholder: 'Name for delivery' },
  { key: 'phone', label: 'Phone number', placeholder: '10-digit mobile number', keyboardType: 'phone-pad' },
  { key: 'street', label: 'House, street and area', placeholder: 'House number, street, landmark' },
  { key: 'city', label: 'City', placeholder: 'City' },
  { key: 'state', label: 'State', placeholder: 'State' },
  { key: 'postalCode', label: 'PIN code', placeholder: '6-digit PIN code', keyboardType: 'number-pad' },
];

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bag = useStore((state) => state.bag);
  const promo = useStore((state) => state.appliedPromo);
  const addresses = useStore((state) => state.addresses);
  const selectedAddressId = useStore((state) => state.selectedAddressId);
  const addAddress = useStore((state) => state.addAddress);
  const selectedAddress = addresses.find((item) => item.id === selectedAddressId);
  const [address, setAddress] = useState(() => ({
    fullName: selectedAddress?.fullName ?? '',
    phone: selectedAddress?.phone ?? '',
    street: selectedAddress?.street ?? '',
    city: selectedAddress?.city ?? '',
    state: selectedAddress?.state ?? '',
    postalCode: selectedAddress?.postalCode ?? '',
  }));
  const [error, setError] = useState('');
  const [opening, setOpening] = useState(false);
  const totals = calculateBagTotals(bag, promo, true);
  const onlineTotals = calculateBagTotals(bag, promo, true, true);

  useEffect(() => {
    if (selectedAddress) {
      setAddress((current) => fields.some((field) => current[field.key]) ? current : {
        fullName: selectedAddress.fullName, phone: selectedAddress.phone,
        street: selectedAddress.street, city: selectedAddress.city,
        state: selectedAddress.state, postalCode: selectedAddress.postalCode,
      });
    }
  }, [selectedAddress]);

  const order = async (payOnline: boolean) => {
    if (opening || bag.length === 0) return;
    const clean = {
      fullName: address.fullName.trim(), phone: address.phone.trim(),
      street: address.street.trim(), city: address.city.trim(),
      state: address.state.trim(), postalCode: address.postalCode.trim(),
    };
    const missing = fields.find((field) => !clean[field.key]);
    if (missing) { setError(`Enter your ${missing.label.toLowerCase()}.`); return; }
    if (!/^[6-9]\d{9}$/.test(clean.phone)) { setError('Enter a valid 10-digit Indian mobile number.'); return; }
    if (!/^\d{6}$/.test(clean.postalCode)) { setError('Enter a valid 6-digit PIN code.'); return; }
    setError('');
    setOpening(true);
    const savedAddress = selectedAddress && fields.every((field) => selectedAddress[field.key] === clean[field.key])
      ? selectedAddress
      : addAddress({ ...clean, label: 'Delivery address' });
    try {
      const orderTotals = payOnline ? onlineTotals : totals;
      await Linking.openURL(bagWhatsAppUrl(bag, orderTotals.subtotal, orderTotals.shippingFee, orderTotals.total, {
        address: savedAddress, promoDiscount: orderTotals.discount, checkoutDiscount: orderTotals.checkoutDiscount, payOnline,
      }));
    } catch {
      setError('Could not open WhatsApp. Check your connection and try again.');
    } finally {
      setOpening(false);
    }
  };

  return <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top + 8 }}>
    <View className="px-5 py-4 border-b border-hairline flex-row items-center gap-4">
      <AnimatedPressable onPress={() => router.back()} accessibilityLabel="Back to bag"><ArrowLeft size={21} color="#1A1A1A" /></AnimatedPressable>
      <Text className="text-xs font-bold tracking-[2px] text-obsidian">CHECKOUT</Text>
    </View>
    <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: Math.max(insets.bottom, 20) }}>
      <Text className="text-[10px] font-bold tracking-[2.5px] text-terracotta">ALMOST YOURS</Text>
      <Text style={{ fontFamily: 'Lastik-Regular', fontSize: 38, lineHeight: 44, color: '#1A1A1A', marginTop: 7 }}>Checkout.</Text>
      <Text className="text-sm text-charcoal leading-6 mt-3">Add your delivery address, then send your order to the seller on WhatsApp.</Text>
      {bag.length === 0 ? <View className="mt-12 border-t border-hairline py-8">
        <Text className="text-sm text-ash">Your bag is empty.</Text>
        <AnimatedPressable onPress={() => router.replace('/(tabs)/discover')} className="mt-5 bg-obsidian p-4"><Text className="text-white text-sm font-bold">Browse the collection</Text></AnimatedPressable>
      </View> : <>
        <View className="mt-8 bg-surface-muted px-5 py-5">
          <Text className="text-[10px] font-bold tracking-[2px] text-terracotta">YOUR OFFERS</Text>
          <Text className="text-sm font-semibold text-obsidian mt-3">10% off your checkout total</Text>
          <Text className="text-xs text-charcoal mt-1">Choose online payment below to save {formatCurrencyExact(onlineTotals.checkoutDiscount)}.</Text>
          <Text className="text-sm font-semibold text-obsidian mt-4">Free delivery on 2 or more items</Text>
          <Text className="text-xs text-charcoal mt-1">{totals.itemCount >= 2 ? 'Applied to your bag.' : 'Add one more item to unlock free delivery.'}</Text>
        </View>
        <View className="mt-8">
          <Text className="text-[10px] font-bold tracking-[2px] text-terracotta mb-4">DELIVERY ADDRESS</Text>
          {fields.map((field) => <View key={field.key} className="mb-4">
            <Text className="text-xs font-semibold text-obsidian mb-2">{field.label}</Text>
            <TextInput value={address[field.key]}
              onChangeText={(value) => { setAddress((current) => ({ ...current, [field.key]: value })); if (error) setError(''); }}
              placeholder={field.placeholder} placeholderTextColor="#777777"
              keyboardType={field.keyboardType ?? 'default'}
              maxLength={field.key === 'phone' ? 10 : field.key === 'postalCode' ? 6 : undefined}
              className="bg-surface border border-hairline px-4 py-3 text-sm text-obsidian" />
          </View>)}
        </View>
        <View className="mt-4 border-t border-hairline">{bag.map((item) => <View key={item.key} className="flex-row gap-4 py-5 border-b border-hairline">
          <View className="flex-1 justify-between"><View><Text className="text-sm font-semibold text-obsidian" numberOfLines={2}>{item.name}</Text>
            <Text className="text-xs text-ash mt-1">{item.color.name} / {item.size} / Qty {item.quantity}</Text></View>
            <Text className="text-sm font-bold text-obsidian mt-2">{formatCurrencyExact(item.price * item.quantity)}</Text></View>
        </View>)}</View>
        <View className="pt-6 gap-3">
          <View className="flex-row justify-between"><Text className="text-xs text-ash">Subtotal</Text><Text className="text-xs text-obsidian">{formatCurrencyExact(totals.subtotal)}</Text></View>
          {totals.discount > 0 && <View className="flex-row justify-between"><Text className="text-xs text-sage">Promo discount ({promo?.code})</Text><Text className="text-xs text-sage">−{formatCurrencyExact(totals.discount)}</Text></View>}
          <View className="flex-row justify-between"><Text className="text-xs text-ash">Delivery</Text><Text className="text-xs text-obsidian">{totals.shippingFee === 0 ? 'Free' : formatCurrencyExact(totals.shippingFee)}</Text></View>
          <View className="flex-row items-center justify-between border-t border-obsidian pt-4 mt-2"><Text style={{ fontFamily: 'Lastik-Regular', fontSize: 24, color: '#1A1A1A' }}>Estimated total</Text><Text className="text-xl font-bold text-obsidian">{formatCurrencyExact(totals.total)}</Text></View>
          <View className="flex-row justify-between"><Text className="text-xs text-sage">With online payment (10% off)</Text><Text className="text-xs font-bold text-sage">{formatCurrencyExact(onlineTotals.total)}</Text></View>
        </View>
        <Text className="text-xs text-ash mt-5">Delivery within {totals.deliveryDays || 7} days. Send the prefilled message in WhatsApp to confirm availability and payment with the seller.</Text>
        {error ? <Text className="text-xs text-terracotta mt-4" accessibilityRole="alert">{error}</Text> : null}
        <AnimatedPressable onPress={() => order(true)} disabled={opening} className="mt-5 h-14 bg-sage px-5 flex-row items-center justify-between">
          <View className="flex-row items-center gap-3"><EditorialIcon name="whatsapp" size={19} /><Text className="text-sm font-bold text-white">Online Pay · {formatCurrencyExact(onlineTotals.total)}</Text></View>
          <ArrowRight size={18} color="#FFFFFF" />
        </AnimatedPressable>
        <Text className="text-xs text-ash mt-2">WhatsApp opens so the seller can arrange online payment.</Text>
        <AnimatedPressable onPress={() => order(false)} disabled={opening} className="mt-4 h-14 bg-obsidian px-5 flex-row items-center justify-between">
          <View className="flex-row items-center gap-3"><EditorialIcon name="whatsapp" size={19} /><Text className="text-sm font-bold text-white">{opening ? 'Opening WhatsApp…' : 'Send order on WhatsApp'}</Text></View>
          <ArrowRight size={18} color="#FFFFFF" />
        </AnimatedPressable>
      </>}
      <View style={{ marginHorizontal: -20, marginTop: 40 }}><StoreFooter /></View>
    </ScrollView>
  </View>;
}
