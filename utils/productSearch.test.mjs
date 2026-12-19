import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matchesProductSearch, productSearchRank, searchTerms } from './productSearch.ts';

const product = {
  name: 'Cotton Day Dress',
  subtitle: 'Easy favourite',
  description: 'Lightweight fabric for warm days.',
  tags: ['summer', 'casual'],
};

test('customer search matches name, description, and tags without category data', () => {
  assert.equal(matchesProductSearch(product, searchTerms('cotton')), true);
  assert.equal(matchesProductSearch(product, searchTerms('warm')), true);
  assert.equal(matchesProductSearch(product, searchTerms('SUMMER')), true);
  assert.equal(matchesProductSearch(product, searchTerms('cotton summer')), true);
  assert.equal(matchesProductSearch(product, searchTerms('jeans')), false);
  assert.equal(matchesProductSearch({ ...product, tags: undefined }, searchTerms('summer')), false);
  assert.equal(productSearchRank(product, searchTerms('cotton')), 0);
  assert.equal(productSearchRank(product, searchTerms('summer')), 2);
});
