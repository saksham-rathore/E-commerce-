import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateBagTotals } from './bagTotals.ts';

const item = (price, quantity = 1, deliveryCharge = 99) => ({ price, quantity, deliveryCharge });

test('charges delivery once for multiple products and quantities', () => {
  const bag = [item(400, 2, 79), item(500, 1, 99)];
  const standard = calculateBagTotals(bag, null, false);
  const express = calculateBagTotals(bag, null, true);
  assert.equal(standard.subtotal, 1300);
  assert.equal(standard.shippingFee, 99);
  assert.equal(standard.total, 1399);
  assert.equal(express.shippingFee, 198);
  assert.equal(express.total, 1498);
});

test('free delivery applies to the entire order at the threshold or with a shipping promo', () => {
  const bag = [item(1000), item(999)];
  assert.equal(calculateBagTotals(bag, null, false).shippingFee, 0);
  assert.equal(calculateBagTotals(bag, null, true).shippingFee, 0);
  assert.equal(calculateBagTotals([item(400)], { type: 'shipping', value: 0 }, false).shippingFee, 0);
  assert.equal(calculateBagTotals([], null, false).shippingFee, 0);
});
