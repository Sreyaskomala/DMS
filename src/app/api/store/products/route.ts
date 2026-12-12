import { NextResponse } from 'next/server';
import { getPublicCatalogProducts } from '@/lib/inventory-store';

export async function GET() {
  const products = await getPublicCatalogProducts();
  return NextResponse.json({ products });
}
