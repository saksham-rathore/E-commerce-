import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../.env', import.meta.url);
let content = readFileSync(file, 'utf8');
if (!/^SS_NEW_SELLER_PASSWORD=$/m.test(content)) {
  throw new Error('SS_NEW_SELLER_PASSWORD must be empty before generating a new password.');
}
const password = randomBytes(24).toString('base64url');
content = content.replace(/^SS_NEW_SELLER_PASSWORD=$/m, `SS_NEW_SELLER_PASSWORD=${password}`);
if (!/^SS_SELLER_PASSWORD=.*$/m.test(content)) throw new Error('SS_SELLER_PASSWORD is missing from .env.');
content = content.replace(/^SS_SELLER_PASSWORD=.*$/m, `SS_SELLER_PASSWORD=${password}`);
writeFileSync(file, content, { mode: 0o600 });
console.log('A new seller password is staged in ignored .env; no value was printed.');
