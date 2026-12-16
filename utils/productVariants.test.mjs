import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  availableSizesForColor,
  colorForImageIndex,
  firstAvailableColorName,
  firstAvailableSizeForColor,
  imageForColor,
  imageIndexForColor,
  isColorSoldOut,
  isProductSoldOut,
  isSizeSoldOut,
  sizesForColor,
} from './productVariants.ts';

test('colour selection uses its matching photo and gallery swipe updates the colour label', () => {
  const product = {
    colors: [{ name: 'Black' }, { name: 'Violet' }, { name: 'Green' }],
    images: ['black.jpg', 'violet.jpg', 'green.jpg'],
  };
  assert.equal(imageIndexForColor(product, 'Violet'), 1);
  assert.equal(imageForColor(product, 'Violet'), 'violet.jpg');
  assert.equal(colorForImageIndex(product, 2), 'Green');
});

test('legacy products with one photo retain that photo for all colours', () => {
  const product = { colors: [{ name: 'Sand' }, { name: 'Ink' }], images: ['sand.jpg'] };
  assert.equal(imageForColor(product, 'Ink'), 'sand.jpg');
  assert.equal(colorForImageIndex(product, 0), undefined);
});

test('per-colour unique sizes and sold-out status resolve accurately', () => {
  const product = {
    sizes: ['S', 'M', 'L'],
    colors: [
      { name: 'Sand', hex: '#C9B89D', sizes: ['S', 'M'], soldOutSizes: ['S', 'M'] },
      { name: 'Ink', hex: '#26272B', sizes: ['M', 'L', 'XL'], soldOutSizes: ['M'] },
      { name: 'Ivory', hex: '#F2E8D9' },
    ],
  };
  assert.deepEqual(sizesForColor(product, 'Sand'), ['S', 'M']);
  assert.deepEqual(sizesForColor(product, 'Ink'), ['M', 'L', 'XL']);
  assert.deepEqual(sizesForColor(product, 'Ivory'), ['S', 'M', 'L']);
  assert.equal(isSizeSoldOut(product, 'Ink', 'M'), true);
  assert.equal(isSizeSoldOut(product, 'Ink', 'L'), false);
  assert.deepEqual(availableSizesForColor(product, 'Ink'), ['L', 'XL']);
  assert.equal(firstAvailableSizeForColor(product, 'Ink'), 'L');
  assert.equal(isColorSoldOut(product, 'Sand'), true);
  assert.equal(isColorSoldOut(product, 'Ink'), false);
  assert.equal(firstAvailableColorName(product), 'Ink');
  assert.equal(isProductSoldOut(product), false);

  const allSoldOut = {
    sizes: ['S', 'M'],
    colors: [{ name: 'Sand', hex: '#C9B89D', sizes: ['S'], soldOutSizes: ['S'] }],
  };
  assert.equal(isProductSoldOut(allSoldOut), true);
});
