import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';

const secretFile = process.argv[2];
if (!secretFile) throw new Error('A private Neon connection string file is required.');
const connection = readFileSync(secretFile, 'utf8').trim();
if (!/^postgres(?:ql)?:\/\//.test(connection)) throw new Error('The private value is not a PostgreSQL URL.');

const sql = neon(connection);
await sql`SELECT 1`;
const tables = await sql`SELECT to_regclass('ss_seller') AS seller, to_regclass('ss_products') AS products`;
if (!tables[0]?.seller || !tables[0]?.products) throw new Error('This database has no store tables. Local .env was not changed.');

const liveUrl = 'https://ecommerce-seven-ecru-72.vercel.app/api/products';
const response = await fetch(liveUrl, { signal: AbortSignal.timeout(15000) });
if (!response.ok) throw new Error(`Live product API returned HTTP ${response.status}. Local .env was not changed.`);
const live = await response.json();
const rows = await sql`SELECT id FROM ss_products`;
const liveIds = (live.products || []).map((product) => product.id).sort();
const databaseIds = rows.map((row) => row.id).sort();
if (JSON.stringify(liveIds) !== JSON.stringify(databaseIds)) throw new Error('The database product IDs do not match the live site. Local .env was not changed.');

const envFile = new URL('../.env', import.meta.url);
const backup = new URL('../.env.before-vercel.local', import.meta.url);
const source = readFileSync(envFile, 'utf8');
if (!/^ECOMMERCE_DATABASE_URL=.*$/m.test(source)) throw new Error('ECOMMERCE_DATABASE_URL is missing from local .env.');
if (!existsSync(backup)) copyFileSync(envFile, backup);
writeFileSync(envFile, source.replace(/^ECOMMERCE_DATABASE_URL=.*$/m, `ECOMMERCE_DATABASE_URL=${connection}`), { mode: 0o600 });
console.log(`Verified ${databaseIds.length} matching products. Local .env now uses the live Neon database.`);
