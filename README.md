# SS Clothing

Android-first clothing storefront built with Expo, React Native, Expo Router, NativeWind, Reanimated, and Zustand.

The web interface uses the supplied editorial regular and medium fonts throughout. Native builds retain the bundled Geist and Lastik font fallback. The website uses a shared white, black, gray, and muted gold palette across shopping and seller screens.

## Run locally

```bash
npm ci
npm run api
# in a second terminal
npm start
```

To view the Android-sized storefront on the laptop, run `npm run web -- --port 8083` in another terminal and open `http://localhost:8083`. Keep the API terminal open for seller products.

For a mobile browser on the same Wi-Fi, open `http://YOUR_COMPUTER_IP:8083`. The site connects to the API at `http://YOUR_COMPUTER_IP:4000`, so keep both servers running. A publicly hosted website needs `EXPO_PUBLIC_API_URL` set to a publicly reachable HTTPS API.

The API creates `server/private/setup-key.txt` on first start. Open **Account → Seller studio**, enter that key, and create the only seller account with a password of at least 12 characters. The seller can upload photos, publish new products, and edit or remove all starter products too. Price, original price, delivery charge, and 3-day return availability are editable per product. The laptop browser keeps the seller session in that tab; Android uses SecureStore.

For Expo Go on a phone, connect the phone and computer to the same network. If Expo cannot determine the API address, put `EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:4000` in an ignored `.env.local` file and reload Expo Go. This is a local development server. A public deployment needs HTTPS and persistent storage.

## Storefront

- First-visit, three-screen onboarding and an editorial mobile storefront with collection photography, clear hierarchy, and understated motion.
- Shop by Girls, Women, Men, Boys, or Kids. Starter products now cover Girls, Women, Men, and Kids. Prices and delivery charges are displayed in Indian rupees.
- Search, category filtering, sorting, saved pieces, product galleries, size and colour selection.
- Bag with quantity controls, swipe removal, delivery choices, promo codes (`SS15`, `FIRSTEDIT`, `FREESHIP`), and a WhatsApp order button.
- The seller sets each product's description and delivery charge. Product pages show the 3-day return window. Buy now opens a prefilled WhatsApp message to +91 79993 31647 with the selected product, size, colour, price, delivery charge, and total. The buyer taps Send in WhatsApp.
- The first listed size uses the seller's base price. The next size adds ₹10, and each following size adds ₹20. Buyers see the exact price for every size before adding it to the bag or opening WhatsApp.
- Product sharing opens Android's share sheet. Catalog cards lead to size and colour selection before an item is added.
- The order review screen shows the selected items and estimated total, then opens a prefilled WhatsApp message. Payment and order confirmation happen directly with the seller. The app does not collect card details or claim an order was paid.
- Local bag and saved pieces persist with AsyncStorage.
- One seller account is enforced by the API. Passwords are hashed on the server, seller actions require a signed session, and the app keeps that session in SecureStore. The setup key, account record, and uploaded images stay under the ignored `server/private/` directory.
- Seller studio supports photo upload, product creation, editing and removal, featured placement, prices, delivery charges, returns, department sizes, and up to eight colour variants. WhatsApp conversations are handled by the seller; the app does not automatically record or fulfil those orders.

Starter product photography loads from Unsplash and requires a network connection. Starter images, descriptions, prices, and shipping thresholds are illustrative demonstration data; the seller can replace or edit those listings.
