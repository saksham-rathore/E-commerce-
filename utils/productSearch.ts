import type { Product } from '@/types/store';

export function searchTerms(query: string): string[] {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

export function matchesProductSearch(product: Product, terms: string[]): boolean {
  const searchable = [product.name, product.subtitle, product.description, ...(product.tags || [])].join(' ').toLowerCase();
  return terms.every((term) => searchable.includes(term));
}

export function productSearchRank(product: Product, terms: string[]): number {
  const name = product.name.toLowerCase();
  if (name.startsWith(terms[0])) return 0;
  if (terms.every((term) => name.includes(term))) return 1;
  if (terms.every((term) => (product.tags || []).some((tag) => tag.toLowerCase().includes(term)))) return 2;
  return 3;
}
