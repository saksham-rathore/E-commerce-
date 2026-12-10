import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, ImagePlus, Minus, Plus, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Text, TextInput } from '@/components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { CATEGORIES } from '@/data/catalog';
import { API_BASE, resolveImage } from '@/lib/api';
import { apiRequest } from '@/lib/api';
import { saveSellerProduct, sellerSession, uploadSellerImage } from '@/lib/seller';
import { useCatalogStore } from '@/store/useCatalogStore';
import { ProductCategory, ProductDepartment } from '@/types/store';
import { formatCurrency } from '@/utils/format';
import { surchargeForSizeIndex } from '@/utils/pricing';

const categories = CATEGORIES.filter((category): category is Exclude<ProductCategory, 'All'> => category !== 'All');
const departments: ProductDepartment[] = ['Girls', 'Women', 'Men', 'Boys', 'Kids'];
const entries = (text: string) => text.split(',').map((part) => part.trim()).filter(Boolean);

export default function SellerProductScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const sellerProducts = useCatalogStore((s) => s.sellerProducts);
  const refresh = useCatalogStore((s) => s.refresh);
  const existing = sellerProducts.find((product) => product.id === id);
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<Exclude<ProductCategory, 'All'>>('Tees');
  const [department, setDepartment] = useState<ProductDepartment>('Girls');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [deliveryCharge, setDeliveryCharge] = useState('0');
  const [returnEligible, setReturnEligible] = useState(true);
  const [description, setDescription] = useState('');
  const [fit, setFit] = useState('');
  const [featured, setFeatured] = useState(false);
  const [sizes, setSizes] = useState('S, M, L');
  const [colorName, setColorName] = useState('Default');
  const [colorHex, setColorHex] = useState('#C9B89D');
  const [details, setDetails] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await sellerSession.token();
        if (!token) throw new Error('Seller sign-in required.');
        await apiRequest('/seller/me', { token });
        if (active) setAuthorized(true);
      } catch {
        if (active) router.replace('/seller');
      }
    })();
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    if (id && !existing) refresh();
  }, [id, existing?.id, refresh]);
  useEffect(() => {
    if (!existing) return;
    setName(existing.name);
    setSubtitle(existing.subtitle);
    setCategory(existing.category);
    setDepartment(existing.department || 'Girls');
    setPrice(String(existing.price));
    setOriginalPrice(existing.originalPrice == null ? '' : String(existing.originalPrice));
    setDeliveryCharge(String(existing.deliveryCharge ?? 0));
    setReturnEligible(existing.returnEligible !== false);
    setDescription(existing.description);
    setFit(existing.fit);
    setFeatured(Boolean(existing.featured));
    setSizes(existing.sizes.join(', '));
    setColorName(existing.colors[0]?.name || 'Default');
    setColorHex(existing.colors[0]?.hex || '#C9B89D');
    setDetails(existing.details.join(', '));
    setImages(existing.images.map((url) => url.startsWith(API_BASE) ? url.slice(API_BASE.length) : url));
  }, [existing?.id]);

  const pickImage = async () => {
    setError('');
    try {
      if (images.length >= 4) throw new Error('You can add up to four photos.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [4, 5], quality: 0.7, base64: true });
      if (result.canceled) return;
      const asset = result.assets[0];
      const base64 = asset?.base64;
      if (!base64) throw new Error('Could not read that photo. Choose another image.');
      const token = await sellerSession.token();
      if (!token) throw new Error('Sign in again to upload photos.');
      setBusy(true);
      const uploaded = await uploadSellerImage(base64, asset.mimeType || 'image/jpeg', token);
      setImages((current) => [...current, uploaded.url]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not upload photo.');
    } finally {
      setBusy(false);
    }
  };
  const save = async () => {
    setBusy(true);
    setError('');
    try {
      const token = await sellerSession.token();
      if (!token) throw new Error('Sign in again to save products.');
      const amount = Number(price);
      const compareAmount = originalPrice.trim() ? Number(originalPrice) : null;
      const deliveryAmount = Number(deliveryCharge);
      if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter a valid price.');
      if (compareAmount !== null && (!Number.isFinite(compareAmount) || compareAmount <= amount)) throw new Error('Original price must be higher than the selling price, or leave it blank.');
      if (!Number.isFinite(deliveryAmount) || deliveryAmount < 0) throw new Error('Enter a valid delivery charge.');
      if (!/^#[0-9a-fA-F]{6}$/.test(colorHex)) throw new Error('Colour hex must look like #C9B89D.');
      await saveSellerProduct({
        name: name.trim(), subtitle: subtitle.trim(), category, department, price: amount, originalPrice: compareAmount, deliveryCharge: deliveryAmount, returnEligible,
        description: description.trim(), fit: fit.trim() || 'Regular fit', featured,
        details: entries(details), sizes: entries(sizes),
        colors: [{ name: colorName.trim() || 'Default', hex: colorHex }],
        images,
      }, token, id);
      await refresh();
      router.back();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save product.');
    } finally {
      setBusy(false);
    }
  };
  const field = (label: string, value: string, change: (value: string) => void, placeholder: string, multiline = false) => <View className="mb-5" key={label}>
    <Text className="text-xs font-bold text-obsidian mb-2">{label}</Text>
    <TextInput value={value} onChangeText={change} placeholder={placeholder} placeholderTextColor="#9B918E" multiline={multiline} style={{ minHeight: multiline ? 96 : 50, textAlignVertical: multiline ? 'top' : 'center' }} className="bg-surface border border-hairline px-4 py-3 text-sm text-obsidian" />
  </View>;
  const moneyField = (label: string, value: string, change: (value: string) => void, minimum: number) => {
    const adjust = (delta: number) => change(String(Math.max(minimum, Math.round(((Number(value) || 0) + delta) * 100) / 100)));
    return <View className="mb-5"><Text className="text-xs font-bold text-obsidian mb-2">{label}</Text><View className="flex-row items-center gap-2"><TextInput value={value} onChangeText={change} keyboardType="decimal-pad" placeholder="0" placeholderTextColor="#9B918E" className="flex-1 bg-surface border border-hairline px-4 py-3 text-sm text-obsidian" /><AnimatedPressable onPress={() => adjust(-10)} accessibilityLabel={`Decrease ${label} by ₹10`} className="w-11 h-11 border border-hairline bg-surface-muted items-center justify-center"><Minus size={18} color="#33272A" /></AnimatedPressable><AnimatedPressable onPress={() => adjust(10)} accessibilityLabel={`Increase ${label} by ₹10`} className="w-11 h-11 bg-obsidian items-center justify-center"><Plus size={18} color="#FFF9F1" /></AnimatedPressable></View></View>;
  };

  if (!authorized) return <View className="flex-1 bg-canvas items-center justify-center"><Text className="text-sm text-ash">Checking seller access…</Text></View>;

  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-canvas">
    <View style={{ paddingTop: insets.top + 8 }} className="px-5 py-3 border-b border-hairline flex-row items-center gap-4">
      <AnimatedPressable onPress={() => router.back()} accessibilityLabel="Back"><ArrowLeft size={21} color="#33272A" /></AnimatedPressable>
      <Text className="text-sm font-bold text-obsidian">{id ? 'Edit product' : 'New product'}</Text>
    </View>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40 }}>
      <Text className="text-[10px] tracking-[2px] font-bold text-terracotta">YOUR COLLECTION</Text>
      <Text style={{ fontFamily: 'Lastik-Regular', fontSize: 30, lineHeight: 36, color: '#33272A', marginBottom: 20 }}>{id ? 'Refine this piece' : 'Add something new'}</Text>
      <Text className="text-xs font-bold text-obsidian mb-3">Photos · {images.length}/4</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 18 }}>
        {images.map((image, index) => <View key={image} className="relative"><Image source={{ uri: resolveImage(image) }} style={{ width: 94, height: 116 }} contentFit="cover" /><AnimatedPressable onPress={() => setImages((current) => current.filter((_, i) => i !== index))} className="absolute right-0 top-0 bg-obsidian p-1"><X size={15} color="#FFF9F1" /></AnimatedPressable></View>)}
        <AnimatedPressable onPress={pickImage} disabled={busy || images.length >= 4} className="w-[94px] h-[116px] border border-hairline items-center justify-center bg-surface"><ImagePlus size={24} color="#A66363" /><Text className="text-[11px] text-ash mt-2">Add photo</Text></AnimatedPressable>
      </ScrollView>
      {field('Product name', name, setName, 'e.g. Linen Day Dress')}
      {field('Short line', subtitle, setSubtitle, 'e.g. Light, easy, everyday')}
      <Text className="text-xs font-bold text-obsidian mb-2">Shop for</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 18, marginBottom: 20 }}>
        {departments.map((option) => <AnimatedPressable key={option} onPress={() => setDepartment(option)} className={`py-2 border-b-2 ${department === option ? 'border-terracotta' : 'border-transparent'}`}><Text className={`text-xs ${department === option ? 'font-bold text-obsidian' : 'text-ash'}`}>{option}</Text></AnimatedPressable>)}
      </ScrollView>
      <Text className="text-xs font-bold text-obsidian mb-2">Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 18, marginBottom: 20 }}>
        {categories.map((option) => <AnimatedPressable key={option} onPress={() => setCategory(option)} className={`py-2 border-b-2 ${category === option ? 'border-terracotta' : 'border-transparent'}`}><Text className={`text-xs ${category === option ? 'font-bold text-obsidian' : 'text-ash'}`}>{option}</Text></AnimatedPressable>)}
      </ScrollView>
      {moneyField('Selling price (₹)', price, setPrice, 1)}
      <View className="mb-5"><Text className="text-xs font-bold text-obsidian mb-2">Original price (₹) · optional</Text><TextInput value={originalPrice} onChangeText={setOriginalPrice} keyboardType="decimal-pad" placeholder="Leave blank if there is no discount" placeholderTextColor="#9B918E" className="bg-surface border border-hairline px-4 py-3 text-sm text-obsidian" /></View>
      {moneyField('Delivery charge (₹)', deliveryCharge, setDeliveryCharge, 0)}
      <Text className="text-xs text-ash -mt-3 mb-5">Set delivery to ₹0 for free delivery. Tap − or + to change by ₹10.</Text>
      <Text className="text-xs font-bold text-obsidian mb-2">Returns</Text>
      <View className="flex-row gap-2 mb-5"><AnimatedPressable onPress={() => setReturnEligible(true)} className={`flex-1 p-3 border ${returnEligible ? 'bg-obsidian border-obsidian' : 'bg-surface border-hairline'}`}><Text className={`text-xs font-bold ${returnEligible ? 'text-white' : 'text-obsidian'}`}>3-day returns</Text></AnimatedPressable><AnimatedPressable onPress={() => setReturnEligible(false)} className={`flex-1 p-3 border ${returnEligible ? 'bg-surface border-hairline' : 'bg-obsidian border-obsidian'}`}><Text className={`text-xs font-bold ${returnEligible ? 'text-obsidian' : 'text-white'}`}>Final sale</Text></AnimatedPressable></View>
      {field('Description', description, setDescription, 'Tell buyers about the piece and how it feels.', true)}
      {field('Fit', fit, setFit, 'e.g. Relaxed fit')}
      <AnimatedPressable onPress={() => setFeatured((current) => !current)} className="mb-5 flex-row items-center gap-3">
        <View className={`w-5 h-5 border items-center justify-center ${featured ? 'bg-obsidian border-obsidian' : 'border-hairline bg-surface'}`}>{featured && <Text className="text-xs text-white">✓</Text>}</View>
        <Text className="text-xs text-obsidian">Feature this piece on the home screen</Text>
      </AnimatedPressable>
      {field('Sizes · smallest to largest, comma separated', sizes, setSizes, 'XS, S, M, L')}
      <Text className="text-xs text-ash -mt-3 mb-5">Size prices: {entries(sizes).map((size, index) => `${size} ${formatCurrency(Math.max(0, Number(price) || 0) + surchargeForSizeIndex(index))}`).join('  ·  ')}</Text>
      <View className="flex-row gap-3"><View className="flex-1">{field('Colour name', colorName, setColorName, 'Rose')}</View><View className="w-32">{field('Colour hex', colorHex, setColorHex, '#C9B89D')}</View></View>
      {field('Details · comma separated', details, setDetails, 'Cotton, Hand wash cold', true)}
      {!!error && <Text className="text-xs text-terracotta mb-4">{error}</Text>}
      <AnimatedPressable onPress={save} disabled={busy} className="bg-obsidian py-4 items-center"><Text className="text-sm font-bold text-white">{busy ? 'Working…' : id ? 'Save changes' : 'Publish product'}</Text></AnimatedPressable>
    </ScrollView>
  </KeyboardAvoidingView>;
}
