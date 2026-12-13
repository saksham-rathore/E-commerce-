import { readFileSync } from 'node:fs';

const rawUrl = process.env.SS_LIVE_API_URL?.trim().replace(/\/+$/, '');
if (!rawUrl?.startsWith('https://')) throw new Error('SS_LIVE_API_URL must be the live HTTPS site.');
if (!process.env.SS_SELLER_EMAIL || !process.env.SS_SELLER_PASSWORD) throw new Error('Seller credentials are missing from .env.');
const base = rawUrl.endsWith('/api') ? rawUrl : `${rawUrl}/api`;
const source = JSON.parse(readFileSync(new URL('./private/store.json', import.meta.url), 'utf8'));

async function call(path, method = 'GET', data, token) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(30000),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status} ${result.error || ''}`);
  return result;
}

const login = await call('/seller/login', 'POST', {
  email: process.env.SS_SELLER_EMAIL,
  password: process.env.SS_SELLER_PASSWORD,
});
console.log('Live seller login: passed');

const catalog = (await call('/products')).products;
let imported = 0;
for (const product of source.products || []) {
  if (catalog.some((live) => live.id === product.id ||
    (live.name === product.name && live.department === product.department && live.category === product.category && live.price === product.price))) continue;

  const images = [];
  for (const image of product.images || []) {
    if (!image.startsWith('/uploads/')) throw new Error(`Missing local upload for ${product.name}. No product was created.`);
    const filename = image.slice('/uploads/'.length);
    if (!/^[0-9a-f-]+\.(jpg|png|webp)$/.test(filename)) throw new Error('Unexpected local image path.');
    const bytes = readFileSync(new URL(`./private/uploads/${filename}`, import.meta.url));
    const mime = filename.endsWith('.png') ? 'image/png' : filename.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
    const uploaded = await call('/seller/images', 'POST', { mime, base64: bytes.toString('base64') }, login.token);
    images.push(uploaded.url);
  }
  const created = await call('/seller/products', 'POST', { ...product, images }, login.token);
  catalog.push(created.product);
  imported++;
  console.log(`Imported ${product.name} to live catalog.`);
}

const buyer = (await call('/products')).products;
for (const product of source.products || []) {
  if (!buyer.some((live) => live.id === product.id ||
    (live.name === product.name && live.department === product.department && live.category === product.category && live.price === product.price))) {
    throw new Error(`Buyer catalog is missing ${product.name}.`);
  }
}
console.log(`Buyer catalog: ${buyer.length} products; ${imported} imported this run.`);
