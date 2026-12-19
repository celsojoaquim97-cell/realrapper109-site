import { collections } from '../data/collections';

export interface Product {
  handle: string; // slug do nome, sem acentos, minúsculas
  name: string;
  price: string; // exatamente como em collections.js: '€ 109'
  priceValue: number; // 109 — apenas para ordenação
  image: string;
  width: number;
  height: number;
  category: string; // 'T-shirts' (derivado do nome conter 'Camiseta')
  collectionSlug: string;
}

function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/—/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getProducts(): Product[] {
  const collection = collections[0];
  if (!collection) return [];
  return collection.pieces.map((piece) => ({
    handle: slugify(piece.name),
    name: piece.name,
    price: piece.price,
    priceValue: parseInt(piece.price.replace(/\D/g, ''), 10),
    image: piece.image,
    width: piece.width,
    height: piece.height,
    category: piece.name.includes('Camiseta') ? 'T-shirts' : '',
    collectionSlug: collection.slug,
  }));
}

export function getProduct(handle: string): Product | undefined {
  return getProducts().find((product) => product.handle === handle);
}

export function getRelated(handle: string, limit = 3): Product[] {
  return getProducts()
    .filter((product) => product.handle !== handle)
    .slice(0, limit);
}
