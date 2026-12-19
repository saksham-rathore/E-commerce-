import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matchesProductSearch, productSearchRank, searchTerms } from './productSearch.ts';

const product = {
  name: 'Cotton Day Dress',
  subtitle: 'Easy favourite',
  description: 'Lightweight fabric for warm days.',
  tags: ['summer', 'casual'],
};

test('customer search matches name and short line only', () => {
  assert.equal(matchesProductSearch(product, searchTerms('cotton')), true);
  assert.equal(matchesProductSearch(product, searchTerms('favourite')), true);
  assert.equal(matchesProductSearch(product, searchTerms('warm')), false);
  assert.equal(matchesProductSearch(product, searchTerms('SUMMER')), false);
  assert.equal(matchesProductSearch(product, searchTerms('cotton favourite')), true);
  assert.equal(matchesProductSearch(product, searchTerms('jeans')), false);
  assert.equal(matchesProductSearch({ ...product, tags: undefined }, searchTerms('summer')), false);
  assert.equal(productSearchRank(product, searchTerms('cotton')), 0);
  assert.equal(productSearchRank(product, searchTerms('favourite')), 2);
});
