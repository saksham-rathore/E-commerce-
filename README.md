# KOVA Studio — React Native Clothing E-Commerce (Android)

An editorial clothing e-commerce mobile app built with **Expo (React Native)**, **Expo Router**, **NativeWind (Tailwind CSS)**, **React Native Reanimated 4**, **React Native Gesture Handler**, **Lucide Icons**, and **Zustand + AsyncStorage**.

## Features

- **Editorial Atelier Home (`app/(tabs)/index.tsx`)**: Parallax scroll-animated hero lookbook carousel, floating sticky header, promo ticker (`KOVA15`), curated Signature Drops strip, category filter pills, and staggered 2-column garment grid with 1-tap quick add & spring wishlist heart animations.
- **Discover & Wishlist (`app/(tabs)/discover.tsx`)**: Real-time search across garments, trending search chips, category filters, sorting (`Featured`, `Price Low–High`, `Price High–Low`, `Top Rated`), and a live Saved Wardrobe toggle.
- **Product Detail (`app/product/[id].tsx`)**: Swipeable multi-photo gallery, colorway swatches, size selector with interactive Size Guide modal, expandable Fabric & Craftsmanship accordion, and animated Add to Bag bar with floating toast notification.
- **Shopping Bag (`app/(tabs)/bag.tsx`)**: Animated free-shipping progress bar (`$200` threshold), swipe-left-to-remove gesture cards (`SwipeableBagItem`), haptic quantity steppers, Standard vs. Express courier speed toggle, and interactive promo codes (`KOVA15`, `FIRSTDROP`, `FREESHIP`).
- **Payment & Checkout (`app/checkout.tsx`)**: Address selector with inline New Address drawer, **Google Pay** (1-tap Android), **Credit/Debit Card** with an interactive 3D-flipping card preview (`PaymentCardPreview`), **UPI / Instant Bank** (`GPay`, `PhonePe`, `Paytm`, `BHIM`), **Pay on Delivery**, pulsing payment authorization state, and animated order confirmation receipt.
- **Account & Order History (`app/(tabs)/profile.tsx`, `app/orders.tsx`)**: Persistent order tracking receipts, saved addresses, promo vault, and wishlist preview.

## Getting Started

```bash
npm install
npm start
```

Press **`a`** in the Expo CLI terminal to launch on an Android Emulator, or scan the QR code using **Expo Go** on your Android device.

## Tech Stack

- **Framework**: Expo SDK 58 / React Native 0.88 / Expo Router
- **Styling**: NativeWind v4 + Tailwind CSS v3
- **Animations & Gestures**: `react-native-reanimated`, `react-native-gesture-handler`, `expo-haptics`
- **State & Persistence**: Zustand + `@react-native-async-storage/async-storage`
- **UI & Media**: `lucide-react-native`, `expo-image`, `expo-linear-gradient`
