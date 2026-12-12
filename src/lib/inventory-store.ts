import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ALL_STORE_PRODUCTS,
  type StoreProduct,
} from '@/lib/store-catalog';

export interface StoreOrderRecord {
  orderId: string;
  customerName: string;
  mobile: string;
  address: string;
  cityState: string;
  pincode: string;
  email?: string;
  rxNote?: string;
  paymentMethod: string;
  paymentStatus: string;
  paymentReference?: string;
  fulfillmentStatus: 'NEW' | 'PACKED' | 'DISPATCHED' | 'DELIVERED';
  totalAmount: number;
  items: { id: string; name: string; quantity: number; unitPrice: number; lineTotal: number }[];
  createdAt: string;
}

interface PersistedState {
  products: StoreProduct[];
  orders: StoreOrderRecord[];
}

const STATE_FILE = path.join('/tmp', 'insulin-inside-store-state.json');

declare global {
  var __II_STORE_STATE__: PersistedState | undefined;
}

function defaultState(): PersistedState {
  return {
    products: ALL_STORE_PRODUCTS.map((p) => ({ ...p, listed: p.listed ?? true })),
    orders: [],
  };
}

function hasSupabase(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url, key };
}

async function supabaseFetch<T>(
  table: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  query = '',
  body?: unknown
): Promise<T | null> {
  const creds = hasSupabase();
  if (!creds) return null;
  const res = await fetch(`${creds.url}/rest/v1/${table}${query ? `?${query}` : ''}`, {
    method,
    headers: {
      apikey: creds.key,
      Authorization: `Bearer ${creds.key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

async function loadState(): Promise<PersistedState> {
  if (globalThis.__II_STORE_STATE__) {
    return globalThis.__II_STORE_STATE__;
  }

  try {
    const raw = await fs.readFile(STATE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as PersistedState;
    if (Array.isArray(parsed.products) && parsed.products.length > 0) {
      globalThis.__II_STORE_STATE__ = {
        products: parsed.products,
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      };
      return globalThis.__II_STORE_STATE__;
    }
  } catch {
    // First boot in this worker
  }

  const seeded = defaultState();
  globalThis.__II_STORE_STATE__ = seeded;
  return seeded;
}

async function saveState(state: PersistedState): Promise<void> {
  globalThis.__II_STORE_STATE__ = state;
  await fs.writeFile(STATE_FILE, JSON.stringify(state), 'utf8').catch(() => {});
}

export async function getAllAdminProducts(): Promise<StoreProduct[]> {
  const supaRows = await supabaseFetch<StoreProduct[]>('store_products', 'GET', 'order=category.asc');
  if (supaRows && supaRows.length > 0) return supaRows;

  const state = await loadState();
  return state.products;
}

export async function getPublicCatalogProducts(): Promise<StoreProduct[]> {
  const all = await getAllAdminProducts();
  return all.filter((p) => p.listed !== false);
}

export async function getProductById(productId: string): Promise<StoreProduct | undefined> {
  const all = await getAllAdminProducts();
  return all.find((p) => p.id === productId);
}

export async function upsertAdminProduct(input: StoreProduct): Promise<StoreProduct> {
  const clean: StoreProduct = {
    ...input,
    listed: input.listed ?? true,
    stockQty: Math.max(0, Math.floor(Number(input.stockQty) || 0)),
    price: Math.max(1, Math.round(Number(input.price) || 0)),
    mrp: Math.max(1, Math.round(Number(input.mrp) || Number(input.price) || 1)),
  };

  await supabaseFetch('store_products', 'POST', 'on_conflict=id', clean).catch(() => null);

  const state = await loadState();
  const idx = state.products.findIndex((p) => p.id === clean.id);
  if (idx >= 0) {
    state.products[idx] = clean;
  } else {
    state.products.unshift(clean);
  }
  await saveState(state);
  return clean;
}

export async function patchAdminProduct(
  productId: string,
  patch: Partial<StoreProduct>
): Promise<StoreProduct | null> {
  await supabaseFetch('store_products', 'PATCH', `id=eq.${encodeURIComponent(productId)}`, patch).catch(
    () => null
  );

  const state = await loadState();
  const idx = state.products.findIndex((p) => p.id === productId);
  if (idx === -1) return null;

  const updated: StoreProduct = {
    ...state.products[idx],
    ...patch,
    stockQty:
      patch.stockQty !== undefined
        ? Math.max(0, Math.floor(Number(patch.stockQty) || 0))
        : state.products[idx].stockQty,
  };
  state.products[idx] = updated;
  await saveState(state);
  return updated;
}

export async function deleteAdminProduct(productId: string): Promise<boolean> {
  await supabaseFetch('store_products', 'DELETE', `id=eq.${encodeURIComponent(productId)}`).catch(
    () => null
  );

  const state = await loadState();
  const before = state.products.length;
  state.products = state.products.filter((p) => p.id !== productId);
  if (state.products.length === before) return false;
  await saveState(state);
  return true;
}

export async function recordStoreOrder(order: StoreOrderRecord): Promise<void> {
  await supabaseFetch('store_orders', 'POST', '', order).catch(() => null);

  const state = await loadState();
  state.orders.unshift(order);

  // Decrement stock quantities on ordered items
  for (const item of order.items) {
    const prod = state.products.find((p) => p.id === item.id);
    if (prod) {
      prod.stockQty = Math.max(0, prod.stockQty - item.quantity);
    }
  }
  await saveState(state);
}

export async function getAllOrders(): Promise<StoreOrderRecord[]> {
  const supaRows = await supabaseFetch<StoreOrderRecord[]>(
    'store_orders',
    'GET',
    'order=createdAt.desc&limit=100'
  );
  if (supaRows) return supaRows;

  const state = await loadState();
  return state.orders;
}

export async function lookupCustomerOrders(query: string): Promise<StoreOrderRecord[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const orders = await getAllOrders();
  return orders.filter(
    (o) =>
      o.orderId.toLowerCase() === q ||
      o.mobile.replace(/\D/g, '').endsWith(q.replace(/\D/g, ''))
  );
}

export async function updateOrderStatus(
  orderId: string,
  fulfillmentStatus: StoreOrderRecord['fulfillmentStatus']
): Promise<StoreOrderRecord | null> {
  await supabaseFetch('store_orders', 'PATCH', `orderId=eq.${encodeURIComponent(orderId)}`, {
    fulfillmentStatus,
  }).catch(() => null);

  const state = await loadState();
  const ord = state.orders.find((o) => o.orderId === orderId);
  if (!ord) return null;
  ord.fulfillmentStatus = fulfillmentStatus;
  await saveState(state);
  return ord;
}
