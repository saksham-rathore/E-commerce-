import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Banknote,
  Check,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  PackageCheck,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  LinearTransition,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { PaymentCardPreview } from '@/components/PaymentCardPreview';
import { calculateBagTotals, useStore } from '@/store/useStore';
import { CardDetails, OrderRecord, PaymentMethodType } from '@/types/store';
import {
  formatCardNumber,
  formatCurrencyExact,
  formatExpiry,
} from '@/utils/format';
import { triggerErrorHaptic, triggerSuccessHaptic } from '@/utils/haptics';

const UPI_APPS = ['GPay', 'PhonePe', 'Paytm', 'BHIM'];

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const checkoutScroll = useRef<React.ElementRef<typeof ScrollView>>(null);

  const bag = useStore((s) => s.bag);
  const appliedPromo = useStore((s) => s.appliedPromo);
  const expressShipping = useStore((s) => s.expressShipping);
  const addresses = useStore((s) => s.addresses);
  const selectedAddressId = useStore((s) => s.selectedAddressId);

  const selectAddress = useStore((s) => s.selectAddress);
  const addAddress = useStore((s) => s.addAddress);
  const placeOrder = useStore((s) => s.placeOrder);

  const totals = calculateBagTotals(bag, appliedPromo, expressShipping);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('gpay');
  const [card, setCard] = useState<CardDetails>({
    cardNumber: '',
    cardHolder: '',
    expiry: '',
    cvv: '',
  });
  const [isCvvFocused, setIsCvvFocused] = useState(false);

  const [selectedUpiApp, setSelectedUpiApp] = useState('GPay');
  const [upiId, setUpiId] = useState('');

  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newLabel, setNewLabel] = useState('Other');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newPostal, setNewPostal] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkoutStage, setCheckoutStage] = useState<
    'review' | 'processing' | 'confirmed'
  >('review');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (checkoutStage === 'processing') {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.12, { duration: 500 }),
          withTiming(1, { duration: 500 })
        ),
        -1,
        true
      );
    }
  }, [checkoutStage, pulseScale]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const handleSaveAddress = () => {
    if (!newName.trim() || !newStreet.trim() || !newCity.trim() || !newState.trim() || !/^\d{6}$/.test(newPostal.trim()) || !/^\d{10}$/.test(newPhone.replace(/\D/g, ''))) {
      triggerErrorHaptic();
      setErrorMsg('Add your name, street, city, state, 10-digit phone and 6-digit PIN.');
      return;
    }
    addAddress({
      label: newLabel || 'Home',
      fullName: newName.trim(),
      phone: newPhone.trim(),
      street: newStreet.trim(),
      city: newCity.trim(),
      state: newState.trim(),
      postalCode: newPostal.trim(),
    });
    setShowNewAddress(false);
    setErrorMsg(null);
    triggerSuccessHaptic();
  };

  const handleCompletePayment = () => {
    if (bag.length === 0) return;
    if (!addresses.some((address) => address.id === selectedAddressId)) {
      setShowNewAddress(true);
      setErrorMsg('Add a delivery address before placing your order.');
      triggerErrorHaptic();
      checkoutScroll.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    if (paymentMethod === 'card') {
      const digits = card.cardNumber.replace(/\D/g, '');
      const validExpiry = /^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry);
      if (digits.length < 13 || !card.cardHolder.trim() || !validExpiry || card.cvv.length < 3) {
        triggerErrorHaptic();
        setErrorMsg('Please fill in valid card number, holder name, expiry, and CVV.');
        return;
      }
    }

    if (paymentMethod === 'upi') {
      if (!upiId.includes('@')) {
        triggerErrorHaptic();
        setErrorMsg('Enter a valid UPI ID (example: name@okicici).');
        return;
      }
    }

    setErrorMsg(null);
    setCheckoutStage('processing');

    const labelMap: Record<PaymentMethodType, string> = {
      gpay: 'Google Pay · Instant UPI',
      card: `Card ending •••• ${card.cardNumber.replace(/\D/g, '').slice(-4) || '4829'}`,
      upi: `${selectedUpiApp} (${upiId})`,
      cod: 'Pay on Delivery (Cash / QR)',
    };

    setTimeout(() => {
      const order = placeOrder(paymentMethod, labelMap[paymentMethod]);
      setConfirmedOrder(order);
      setCheckoutStage('confirmed');
      triggerSuccessHaptic();
    }, 1500);
  };

  // Processing Overlay Screen
  if (checkoutStage === 'processing') {
    return (
      <View className="flex-1 bg-obsidian items-center justify-center px-8">
        <Animated.View
          style={pulseStyle}
          className="w-24 h-24 rounded-full bg-terracotta/25 items-center justify-center mb-6 border border-terracotta/50"
        >
          <View className="w-16 h-16 rounded-full bg-terracotta items-center justify-center">
            <Lock size={28} color="#FFFFFF" />
          </View>
        </Animated.View>
        <Text className="text-xl font-black text-white tracking-tight text-center">
          Placing your order
        </Text>
        <Text className="text-xs text-white/65 text-center mt-2 leading-5">
          Preparing your SS girls collections order...
        </Text>
      </View>
    );
  }

  // Order Confirmed Celebration Screen
  if (checkoutStage === 'confirmed' && confirmedOrder) {
    return (
      <View
        style={{ paddingTop: insets.top + 20, paddingBottom: Math.max(insets.bottom, 20) }}
        className="flex-1 bg-canvas px-5 justify-between"
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <Animated.View
            entering={ZoomIn.springify().damping(14)}
            className="items-center pt-6 pb-5"
          >
            <View className="w-20 h-20 rounded-full bg-sage/15 items-center justify-center mb-4 border border-sage/30">
              <CheckCircle2 size={44} color="#657A67" strokeWidth={2.2} />
            </View>
            <Text className="text-[11px] font-bold tracking-[2.4px] text-sage uppercase">
              ORDER CONFIRMED
            </Text>
            <Text className="text-[26px] font-black text-obsidian tracking-tight mt-1 text-center">
              Thank you for your order
            </Text>
            <Text className="text-xs text-ash mt-1 text-center">
              Order {confirmedOrder.id} · Estimated arrival {confirmedOrder.estimatedDelivery}
            </Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(140).springify()}
            className="bg-surface rounded-sm p-5 border border-hairline gap-3"
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <PackageCheck size={18} color="#33272A" />
                <Text className="text-xs font-extrabold uppercase tracking-wider text-obsidian">
                  Dispatch Receipt
                </Text>
              </View>
              <View className="bg-sage/15 px-3 py-1 rounded-full">
                <Text className="text-[10px] font-bold text-sage uppercase">
                  {confirmedOrder.status}
                </Text>
              </View>
            </View>

            <View className="h-[1px] bg-hairline" />

            {confirmedOrder.items.map((item) => (
              <View key={item.key} className="flex-row items-center gap-3">
                <Image
                  source={{ uri: item.image }}
                  style={{ width: 48, height: 58, borderRadius: 12 }}
                  contentFit="cover"
                />
                <View className="flex-1">
                  <Text numberOfLines={1} className="text-xs font-bold text-obsidian">
                    {item.name}
                  </Text>
                  <Text className="text-[11px] text-ash mt-0.5">
                    Size {item.size} · {item.color.name} · Qty {item.quantity}
                  </Text>
                </View>
                <Text className="text-xs font-extrabold text-obsidian">
                  {formatCurrencyExact(item.price * item.quantity)}
                </Text>
              </View>
            ))}

            <View className="h-[1px] bg-hairline" />

            <View className="flex-row justify-between">
              <Text className="text-xs text-ash">Payment Method</Text>
              <Text className="text-xs font-bold text-obsidian">
                {confirmedOrder.paymentLabel}
              </Text>
            </View>

            <View className="flex-row justify-between">
              <Text className="text-xs text-ash">Deliver To</Text>
              <Text numberOfLines={1} className="text-xs font-semibold text-obsidian max-w-[200px] text-right">
                {confirmedOrder.address.street}, {confirmedOrder.address.city}
              </Text>
            </View>

            <View className="flex-row justify-between pt-1">
              <Text className="text-sm font-extrabold text-obsidian">Amount Paid</Text>
              <Text className="text-base font-black text-obsidian">
                {formatCurrencyExact(confirmedOrder.total)}
              </Text>
            </View>
          </Animated.View>
        </ScrollView>

        <View className="gap-2.5 pt-4">
          <AnimatedPressable
            haptic
            onPress={() => router.replace('/orders')}
            className="h-14 rounded-full bg-obsidian items-center justify-center"
          >
            <Text className="text-xs font-extrabold uppercase tracking-widest text-white">
              Track Order History
            </Text>
          </AnimatedPressable>
          <AnimatedPressable
            haptic
            onPress={() => router.replace('/(tabs)')}
            className="h-13 py-3.5 rounded-full bg-surface border border-hairline items-center justify-center"
          >
            <Text className="text-xs font-bold uppercase tracking-widest text-obsidian">
              Continue Shopping
            </Text>
          </AnimatedPressable>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-canvas"
    >
      {/* Header */}
      <View
        style={{ paddingTop: insets.top + 8 }}
        className="px-5 pb-3.5 bg-surface border-b border-hairline flex-row items-center justify-between"
      >
        <AnimatedPressable
          haptic
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface-muted items-center justify-center"
        >
          <ArrowLeft size={18} color="#33272A" />
        </AnimatedPressable>

        <View className="items-center">
          <Text className="text-[10px] font-bold tracking-[2px] text-ash uppercase">
            DEMO CHECKOUT
          </Text>
          <Text className="text-base font-black text-obsidian">
            Payment & Delivery
          </Text>
        </View>

        <View className="w-10 h-10 rounded-full bg-sage/10 items-center justify-center">
          <ShieldCheck size={18} color="#657A67" />
        </View>
      </View>

      <ScrollView
        ref={checkoutScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 20, paddingBottom: 140 }}
      >
        {/* 1. Delivery Address */}
        <Animated.View entering={FadeInDown.duration(320)} className="mb-5">
          {errorMsg && <Text className="text-xs font-semibold text-terracotta mb-3">{errorMsg}</Text>}
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center gap-2">
              <MapPin size={16} color="#A66363" />
              <Text className="text-xs font-extrabold uppercase tracking-wider text-obsidian">
                1. Delivery Address
              </Text>
            </View>
            <AnimatedPressable
              haptic
              onPress={() => setShowNewAddress((v) => !v)}
              className="flex-row items-center gap-1"
            >
              <Plus size={14} color="#A66363" />
              <Text className="text-xs font-bold text-terracotta">
                {showNewAddress ? 'Cancel' : 'Add New'}
              </Text>
            </AnimatedPressable>
          </View>

          {showNewAddress && (
            <Animated.View
              entering={FadeIn.duration(220)}
              className="bg-surface rounded-sm p-4 border border-hairline mb-3 gap-2.5"
            >
              <TextInput
                value={newLabel}
                onChangeText={setNewLabel}
                placeholder="Label (Home, Work, Other)"
                placeholderTextColor="#9A98A0"
                className="bg-surface-muted rounded-xl px-3.5 py-2.5 text-xs font-semibold text-obsidian"
              />
              <TextInput
                value={newName}
                onChangeText={setNewName}
                placeholder="Full Name"
                placeholderTextColor="#9A98A0"
                className="bg-surface-muted rounded-xl px-3.5 py-2.5 text-xs font-semibold text-obsidian"
              />
              <TextInput
                value={newPhone}
                onChangeText={setNewPhone}
                keyboardType="phone-pad"
                placeholder="Phone Number"
                placeholderTextColor="#9A98A0"
                className="bg-surface-muted rounded-xl px-3.5 py-2.5 text-xs font-semibold text-obsidian"
              />
              <TextInput
                value={newStreet}
                onChangeText={setNewStreet}
                placeholder="Street Address & Apartment"
                placeholderTextColor="#9A98A0"
                className="bg-surface-muted rounded-xl px-3.5 py-2.5 text-xs font-semibold text-obsidian"
              />
              <View className="flex-row gap-2">
                <TextInput
                  value={newCity}
                  onChangeText={setNewCity}
                  placeholder="City"
                  placeholderTextColor="#9A98A0"
                  className="flex-1 bg-surface-muted rounded-xl px-3.5 py-2.5 text-xs font-semibold text-obsidian"
                />
                <TextInput
                  value={newPostal}
                  onChangeText={setNewPostal}
                  keyboardType="number-pad"
                  placeholder="PIN / ZIP"
                  placeholderTextColor="#9A98A0"
                  className="w-28 bg-surface-muted rounded-xl px-3.5 py-2.5 text-xs font-semibold text-obsidian"
                />
              </View>
              <TextInput
                value={newState}
                onChangeText={setNewState}
                placeholder="State"
                placeholderTextColor="#9A98A0"
                className="bg-surface-muted rounded-xl px-3.5 py-2.5 text-xs font-semibold text-obsidian"
              />
              <AnimatedPressable
                haptic
                onPress={handleSaveAddress}
                className="bg-obsidian py-3 rounded-xl items-center mt-1"
              >
                <Text className="text-xs font-extrabold text-white uppercase tracking-wider">
                  Save & Select Address
                </Text>
              </AnimatedPressable>
            </Animated.View>
          )}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10 }}
          >
            {addresses.map((addr) => {
              const selected = addr.id === selectedAddressId;
              return (
                <AnimatedPressable
                  key={addr.id}
                  haptic
                  onPress={() => selectAddress(addr.id)}
                  className={`w-[240px] rounded-sm p-4 border ${
                    selected
                      ? 'bg-obsidian border-obsidian'
                      : 'bg-surface border-hairline'
                  }`}
                >
                  <View className="flex-row items-center justify-between mb-1.5">
                    <View
                      className={`px-2.5 py-0.5 rounded-full ${
                        selected ? 'bg-terracotta' : 'bg-surface-muted'
                      }`}
                    >
                      <Text
                        className={`text-[10px] font-bold uppercase ${
                          selected ? 'text-white' : 'text-charcoal'
                        }`}
                      >
                        {addr.label}
                      </Text>
                    </View>
                    {selected && <Check size={15} color="#FFFFFF" strokeWidth={2.5} />}
                  </View>
                  <Text
                    className={`text-xs font-bold ${
                      selected ? 'text-white' : 'text-obsidian'
                    }`}
                  >
                    {addr.fullName}
                  </Text>
                  <Text
                    numberOfLines={2}
                    className={`text-[11px] mt-1 leading-4 ${
                      selected ? 'text-white/75' : 'text-ash'
                    }`}
                  >
                    {addr.street}, {addr.city} {addr.postalCode}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </ScrollView>
          {addresses.length === 0 && <Text className="text-xs text-ash mt-2">Add an address to continue.</Text>}
        </Animated.View>

        {/* 2. Payment Method Section */}
        <Animated.View
          entering={FadeInDown.delay(80).duration(320)}
          layout={LinearTransition.springify()}
          className="mb-5"
        >
          <View className="flex-row items-center gap-2 mb-3">
            <Wallet size={16} color="#A66363" />
            <Text className="text-xs font-extrabold uppercase tracking-wider text-obsidian">
              2. Payment Method
            </Text>
          </View>

          <View className="gap-3">
            {/* Option A: Google Pay */}
            <AnimatedPressable
              haptic
              onPress={() => setPaymentMethod('gpay')}
              className={`bg-surface rounded-sm p-4 border ${
                paymentMethod === 'gpay' ? 'border-obsidian border-2' : 'border-hairline'
              }`}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-sm bg-obsidian items-center justify-center">
                    <Sparkles size={18} color="#FFFFFF" />
                  </View>
                  <View>
                    <View className="flex-row items-center gap-2">
                      <Text className="text-sm font-extrabold text-obsidian">
                        Google Pay
                      </Text>
                      <View className="bg-sage/15 px-2 py-0.5 rounded-full">
                        <Text className="text-[9px] font-bold text-sage uppercase">
                          1-Tap Android
                        </Text>
                      </View>
                    </View>
                    <Text className="text-[11px] text-ash mt-0.5">
                      Express checkout · choose your payment method
                    </Text>
                  </View>
                </View>

                <View
                  className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
                    paymentMethod === 'gpay'
                      ? 'border-obsidian bg-obsidian'
                      : 'border-ash/40'
                  }`}
                >
                  {paymentMethod === 'gpay' && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                </View>
              </View>
            </AnimatedPressable>

            {/* Option B: Credit / Debit Card with 3D Flip Preview */}
            <Animated.View
              layout={LinearTransition.springify()}
              className={`bg-surface rounded-sm p-4 border ${
                paymentMethod === 'card' ? 'border-obsidian border-2' : 'border-hairline'
              }`}
            >
              <AnimatedPressable
                haptic
                onPress={() => setPaymentMethod('card')}
                className="flex-row items-center justify-between"
              >
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-sm bg-surface-muted items-center justify-center">
                    <CreditCard size={18} color="#33272A" />
                  </View>
                  <View>
                    <Text className="text-sm font-extrabold text-obsidian">
                      Credit / Debit Card
                    </Text>
                    <Text className="text-[11px] text-ash mt-0.5">
                      Visa, Mastercard, RuPay & Amex
                    </Text>
                  </View>
                </View>

                <View
                  className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
                    paymentMethod === 'card'
                      ? 'border-obsidian bg-obsidian'
                      : 'border-ash/40'
                  }`}
                >
                  {paymentMethod === 'card' && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                </View>
              </AnimatedPressable>

              {paymentMethod === 'card' && (
                <Animated.View entering={FadeIn.duration(260)} className="mt-4 gap-3">
                  <PaymentCardPreview card={card} isFlipped={isCvvFocused} />

                  <TextInput
                    value={card.cardNumber}
                    onChangeText={(t) =>
                      setCard((prev) => ({
                        ...prev,
                        cardNumber: formatCardNumber(t),
                      }))
                    }
                    onFocus={() => setIsCvvFocused(false)}
                    keyboardType="number-pad"
                    maxLength={19}
                    placeholder="Card Number (e.g. 4532 8910 2231 4829)"
                    placeholderTextColor="#9A98A0"
                    className="bg-surface-muted rounded-sm px-4 py-3 text-xs font-bold text-obsidian border border-hairline"
                  />

                  <TextInput
                    value={card.cardHolder}
                    onChangeText={(t) =>
                      setCard((prev) => ({ ...prev, cardHolder: t }))
                    }
                    onFocus={() => setIsCvvFocused(false)}
                    autoCapitalize="characters"
                    placeholder="Cardholder Name"
                    placeholderTextColor="#9A98A0"
                    className="bg-surface-muted rounded-sm px-4 py-3 text-xs font-bold text-obsidian border border-hairline"
                  />

                  <View className="flex-row gap-2.5">
                    <TextInput
                      value={card.expiry}
                      onChangeText={(t) =>
                        setCard((prev) => ({
                          ...prev,
                          expiry: formatExpiry(t),
                        }))
                      }
                      onFocus={() => setIsCvvFocused(false)}
                      keyboardType="number-pad"
                      maxLength={5}
                      placeholder="MM/YY"
                      placeholderTextColor="#9A98A0"
                      className="flex-1 bg-surface-muted rounded-sm px-4 py-3 text-xs font-bold text-obsidian border border-hairline"
                    />
                    <TextInput
                      value={card.cvv}
                      onChangeText={(t) =>
                        setCard((prev) => ({
                          ...prev,
                          cvv: t.replace(/\D/g, '').slice(0, 4),
                        }))
                      }
                      onFocus={() => setIsCvvFocused(true)}
                      onBlur={() => setIsCvvFocused(false)}
                      keyboardType="number-pad"
                      maxLength={4}
                      secureTextEntry
                      placeholder="CVV"
                      placeholderTextColor="#9A98A0"
                      className="flex-1 bg-surface-muted rounded-sm px-4 py-3 text-xs font-bold text-obsidian border border-hairline"
                    />
                  </View>
                </Animated.View>
              )}
            </Animated.View>

            {/* Option C: UPI / Instant Bank */}
            <Animated.View
              layout={LinearTransition.springify()}
              className={`bg-surface rounded-sm p-4 border ${
                paymentMethod === 'upi' ? 'border-obsidian border-2' : 'border-hairline'
              }`}
            >
              <AnimatedPressable
                haptic
                onPress={() => setPaymentMethod('upi')}
                className="flex-row items-center justify-between"
              >
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-sm bg-surface-muted items-center justify-center">
                    <Smartphone size={18} color="#33272A" />
                  </View>
                  <View>
                    <Text className="text-sm font-extrabold text-obsidian">
                      UPI / Instant Bank
                    </Text>
                    <Text className="text-[11px] text-ash mt-0.5">
                      PhonePe, Paytm, GPay UPI ID
                    </Text>
                  </View>
                </View>

                <View
                  className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
                    paymentMethod === 'upi'
                      ? 'border-obsidian bg-obsidian'
                      : 'border-ash/40'
                  }`}
                >
                  {paymentMethod === 'upi' && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                </View>
              </AnimatedPressable>

              {paymentMethod === 'upi' && (
                <Animated.View entering={FadeIn.duration(220)} className="mt-4 gap-3">
                  <View className="flex-row gap-2">
                    {UPI_APPS.map((app) => {
                      const active = app === selectedUpiApp;
                      return (
                        <AnimatedPressable
                          key={app}
                          haptic
                          onPress={() => setSelectedUpiApp(app)}
                          className={`flex-1 py-2.5 rounded-xl items-center border ${
                            active
                              ? 'bg-obsidian border-obsidian'
                              : 'bg-surface-muted border-hairline'
                          }`}
                        >
                          <Text
                            className={`text-[11px] font-bold ${
                              active ? 'text-white' : 'text-obsidian'
                            }`}
                          >
                            {app}
                          </Text>
                        </AnimatedPressable>
                      );
                    })}
                  </View>
                  <TextInput
                    value={upiId}
                    onChangeText={setUpiId}
                    autoCapitalize="none"
                    placeholder="Enter UPI ID (e.g. user@okhdfcbank)"
                    placeholderTextColor="#9A98A0"
                    className="bg-surface-muted rounded-sm px-4 py-3 text-xs font-bold text-obsidian border border-hairline"
                  />
                </Animated.View>
              )}
            </Animated.View>

            {/* Option D: Cash / Pay on Delivery */}
            <AnimatedPressable
              haptic
              onPress={() => setPaymentMethod('cod')}
              className={`bg-surface rounded-sm p-4 border ${
                paymentMethod === 'cod' ? 'border-obsidian border-2' : 'border-hairline'
              }`}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-sm bg-surface-muted items-center justify-center">
                    <Banknote size={18} color="#33272A" />
                  </View>
                  <View>
                    <Text className="text-sm font-extrabold text-obsidian">
                      Pay on Delivery
                    </Text>
                    <Text className="text-[11px] text-ash mt-0.5">
                      Cash or scan QR code at doorstep
                    </Text>
                  </View>
                </View>

                <View
                  className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
                    paymentMethod === 'cod'
                      ? 'border-obsidian bg-obsidian'
                      : 'border-ash/40'
                  }`}
                >
                  {paymentMethod === 'cod' && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                </View>
              </View>
            </AnimatedPressable>
          </View>
        </Animated.View>

        {/* 3. Order Summary */}
        <View className="bg-surface rounded-sm p-4 border border-hairline gap-2">
          <Text className="text-xs font-extrabold uppercase tracking-wider text-obsidian mb-1">
            3. Order Summary ({totals.itemCount} items)
          </Text>
          <View className="flex-row justify-between">
            <Text className="text-xs text-ash">Subtotal</Text>
            <Text className="text-xs font-bold text-obsidian">
              {formatCurrencyExact(totals.subtotal)}
            </Text>
          </View>
          {totals.discount > 0 && (
            <View className="flex-row justify-between">
              <Text className="text-xs text-sage">Promo Savings</Text>
              <Text className="text-xs font-bold text-sage">
                -{formatCurrencyExact(totals.discount)}
              </Text>
            </View>
          )}
          <View className="flex-row justify-between">
            <Text className="text-xs text-ash">Courier Shipping</Text>
            <Text className="text-xs font-bold text-obsidian">
              {totals.shippingFee === 0
                ? 'FREE'
                : formatCurrencyExact(totals.shippingFee)}
            </Text>
          </View>
          <View className="h-[1px] bg-hairline my-1" />
          <View className="flex-row justify-between items-center">
            <Text className="text-sm font-black text-obsidian">Total Payable</Text>
            <Text className="text-xl font-black text-obsidian">
              {formatCurrencyExact(totals.total)}
            </Text>
          </View>
        </View>

        {errorMsg && (
          <Animated.View
            entering={FadeIn.duration(200)}
            className="mt-3 bg-terracotta/15 border border-terracotta/40 rounded-sm px-4 py-3"
          >
            <Text className="text-xs font-bold text-terracotta">{errorMsg}</Text>
          </Animated.View>
        )}
      </ScrollView>

      {/* Bottom Sticky Pay CTA */}
      <View
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        className="absolute bottom-0 left-0 right-0 bg-surface/95 border-t border-hairline px-5 pt-3.5"
      >
        <AnimatedPressable
          haptic
          onPress={handleCompletePayment}
          className="h-14 bg-obsidian flex-row items-center justify-center gap-2.5"
        >
          <Lock size={16} color="#FFFFFF" />
          <Text className="text-xs font-extrabold tracking-widest text-white uppercase">
            {paymentMethod === 'cod'
              ? `Place Order · ${formatCurrencyExact(totals.total)}`
              : `Place Demo Order · ${formatCurrencyExact(totals.total)}`}
          </Text>
        </AnimatedPressable>
      </View>
    </KeyboardAvoidingView>
  );
}
