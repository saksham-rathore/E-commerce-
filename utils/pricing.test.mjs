import assert from 'node:assert/strict';
import { test } from 'node:test';
import { priceForSize, sizeSurcharge } from './pricing.ts';

test('each larger size uses the displayed ₹10 then ₹20 increments', () => {
  const product = { price: 900, sizes: ['S', 'M', 'L', 'XL'] };
  assert.deepEqual(product.sizes.map((size) => priceForSize(product, size)), [900, 910, 930, 950]);
  assert.equal(sizeSurcharge(product, 'XL'), 50);
  assert.equal(priceForSize({ price: 700, sizes: ['ONE SIZE'] }, 'ONE SIZE'), 700);
});
