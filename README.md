# SS girls collections

Android-first clothing storefront built with Expo, React Native, Expo Router, NativeWind, Reanimated, and Zustand.

## Run locally

```bash
npm ci
npm run api
# in a second terminal
npm start
```

To view the Android-sized storefront on the laptop, run `npm run web -- --port 8083` in another terminal and open `http://localhost:8083`. Keep the API terminal open for seller products.

The API creates `server/private/setup-key.txt` on first start. Open **Account → Seller studio**, enter that key, and create the only seller account with a password of at least 12 characters. The seller can then upload photos, publish products, edit listings, and remove listings. Buyer screens show published products when the API is reachable.

For Expo Go on a phone, connect the phone and computer to the same network. If Expo cannot determine the API address, put `EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:4000` in an ignored `.env.local` file and reload Expo Go. This is a local development server. A public deployment needs HTTPS and persistent storage.

## Storefront

- Editorial home with a three-colour SVG SS monogram, two collection stories, featured pieces, and a filterable catalog.
- Shop by Girls, Women, Men, Boys, or Kids. Prices and delivery charges are displayed in Indian rupees.
- Search, category filtering, sorting, saved pieces, product galleries, size and colour selection.
- Bag with quantity controls, swipe removal, delivery choices, promo codes (`SS15`, `FIRSTEDIT`, `FREESHIP`), and a WhatsApp order button.
- The seller sets each product's description and delivery charge. Product pages show the 3-day return window. Buy now opens a prefilled WhatsApp message to +91 79993 31647 with the selected product, size, colour, price, delivery charge, and total. The buyer taps Send in WhatsApp.
- Local persistence with AsyncStorage. Checkout and order confirmation are a **frontend demonstration**; payment methods do not connect to a payment provider or charge a customer.
- One seller account is enforced by the API. Passwords are hashed on the server, seller actions require a signed session, and the app keeps that session in SecureStore. The setup key, account record, and uploaded images stay under the ignored `server/private/` directory.

Product photography loads from Unsplash and requires a network connection. Images, product descriptions, prices, and shipping thresholds are illustrative demonstration data.
