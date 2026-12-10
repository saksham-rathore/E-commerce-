# SS girls collections

Android-first clothing storefront built with Expo, React Native, Expo Router, NativeWind, Reanimated, and Zustand.

Typography uses the supplied Lastik face for display titles and Geist for interface text, prices, forms, and buttons. Geist v1.10.0 comes from the official release under the SIL Open Font License; its licence is in `assets/fonts/OFL-Geist.txt`. The Lastik OpenType file was converted from the supplied WOFF for Android with `scripts/woff-to-sfnt.mjs`.

## Run locally

```bash
npm ci
npm run api
# in a second terminal
npm start
```

To view the Android-sized storefront on the laptop, run `npm run web -- --port 8083` in another terminal and open `http://localhost:8083`. Keep the API terminal open for seller products.

The API creates `server/private/setup-key.txt` on first start. Open **Account → Seller studio**, enter that key, and create the only seller account with a password of at least 12 characters. The seller can upload photos, publish new products, and edit or remove all starter products too. Price, original price, delivery charge, and 3-day return availability are editable per product. The laptop browser keeps the seller session in that tab; Android uses SecureStore.

For Expo Go on a phone, connect the phone and computer to the same network. If Expo cannot determine the API address, put `EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:4000` in an ignored `.env.local` file and reload Expo Go. This is a local development server. A public deployment needs HTTPS and persistent storage.

## Storefront

- Editorial home with a three-colour SVG SS monogram, two collection stories, featured pieces, and a filterable catalog.
- Shop by Girls, Women, Men, Boys, or Kids. Prices and delivery charges are displayed in Indian rupees.
- Search, category filtering, sorting, saved pieces, product galleries, size and colour selection.
- Bag with quantity controls, swipe removal, delivery choices, promo codes (`SS15`, `FIRSTEDIT`, `FREESHIP`), and a WhatsApp order button.
- The seller sets each product's description and delivery charge. Product pages show the 3-day return window. Buy now opens a prefilled WhatsApp message to +91 79993 31647 with the selected product, size, colour, price, delivery charge, and total. The buyer taps Send in WhatsApp.
- The first listed size uses the seller's base price. The next size adds ₹10, and each following size adds ₹20. Buyers see the exact price for every size before adding it to the bag or opening WhatsApp.
- Product sharing opens Android's share sheet. Catalog cards lead to size and colour selection before an item is added.
- The payment-options page shows UPI, cards, and net banking. Secure payment remains disabled until a payment provider is connected through a server. The app does not collect card details or claim an order was paid. To enable it, create and verify payment orders on the server, then open the provider's secure checkout from the app; keep secret API keys on the server only.
- Local bag and saved pieces persist with AsyncStorage.
- One seller account is enforced by the API. Passwords are hashed on the server, seller actions require a signed session, and the app keeps that session in SecureStore. The setup key, account record, and uploaded images stay under the ignored `server/private/` directory.

Starter product photography loads from Unsplash and requires a network connection. Starter images, descriptions, prices, and shipping thresholds are illustrative demonstration data; the seller can replace or edit those listings.
