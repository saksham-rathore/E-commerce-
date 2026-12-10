import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, ImagePlus, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { CATEGORIES } from '@/data/catalog';
import { API_BASE, resolveImage } from '@/lib/api';
import { saveSellerProduct, sellerSession, uploadSellerImage } from '@/lib/seller';
import { useCatalogStore } from '@/store/useCatalogStore';
import { ProductCategory, ProductDepartment } from '@/types/store';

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
  const [deliveryCharge, setDeliveryCharge] = useState('0');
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
    setDeliveryCharge(String(existing.deliveryCharge ?? 0));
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
      const base64 = result.assets[0]?.base64;
      if (!base64) throw new Error('Could not read that photo. Choose another image.');
      const token = await sellerSession.token();
      if (!token) throw new Error('Sign in again to upload photos.');
      setBusy(true);
      const uploaded = await uploadSellerImage(base64, token);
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
      const deliveryAmount = Number(deliveryCharge);
      if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter a valid price.');
      if (!Number.isFinite(deliveryAmount) || deliveryAmount < 0) throw new Error('Enter a valid delivery charge.');
      if (!/^#[0-9a-fA-F]{6}$/.test(colorHex)) throw new Error('Colour hex must look like #C9B89D.');
      await saveSellerProduct({
        name: name.trim(), subtitle: subtitle.trim(), category, department, price: amount, deliveryCharge: deliveryAmount,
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

  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-canvas">
    <View style={{ paddingTop: insets.top + 8 }} className="px-5 py-3 border-b border-hairline flex-row items-center gap-4">
      <AnimatedPressable onPress={() => router.back()} accessibilityLabel="Back"><ArrowLeft size={21} color="#33272A" /></AnimatedPressable>
      <Text className="text-sm font-bold text-obsidian">{id ? 'Edit product' : 'New product'}</Text>
    </View>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40 }}>
      <Text className="text-[10px] tracking-[2px] font-bold text-terracotta">YOUR COLLECTION</Text>
      <Text style={{ fontFamily: 'serif', fontSize: 29, color: '#33272A', marginBottom: 20 }}>{id ? 'Refine this piece' : 'Add something new'}</Text>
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
      <View className="mb-5"><Text className="text-xs font-bold text-obsidian mb-2">Price (₹)</Text><TextInput value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor="#9B918E" className="bg-surface border border-hairline px-4 py-3 text-sm text-obsidian" /></View>
      <View className="mb-5"><Text className="text-xs font-bold text-obsidian mb-2">Delivery charge (₹) · 0 for free</Text><TextInput value={deliveryCharge} onChangeText={setDeliveryCharge} keyboardType="decimal-pad" placeholder="0" placeholderTextColor="#9B918E" className="bg-surface border border-hairline px-4 py-3 text-sm text-obsidian" /></View>
      {field('Description', description, setDescription, 'Tell buyers about the piece and how it feels.', true)}
      {field('Fit', fit, setFit, 'e.g. Relaxed fit')}
      <AnimatedPressable onPress={() => setFeatured((current) => !current)} className="mb-5 flex-row items-center gap-3">
        <View className={`w-5 h-5 border items-center justify-center ${featured ? 'bg-obsidian border-obsidian' : 'border-hairline bg-surface'}`}>{featured && <Text className="text-xs text-white">✓</Text>}</View>
        <Text className="text-xs text-obsidian">Feature this piece on the home screen</Text>
      </AnimatedPressable>
      {field('Sizes · comma separated', sizes, setSizes, 'XS, S, M, L')}
      <View className="flex-row gap-3"><View className="flex-1">{field('Colour name', colorName, setColorName, 'Rose')}</View><View className="w-32">{field('Colour hex', colorHex, setColorHex, '#C9B89D')}</View></View>
      {field('Details · comma separated', details, setDetails, 'Cotton, Hand wash cold', true)}
      {!!error && <Text className="text-xs text-terracotta mb-4">{error}</Text>}
      <AnimatedPressable onPress={save} disabled={busy} className="bg-obsidian py-4 items-center"><Text className="text-sm font-bold text-white">{busy ? 'Working…' : id ? 'Save changes' : 'Publish product'}</Text></AnimatedPressable>
    </ScrollView>
  </KeyboardAvoidingView>;
}
