import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ALL_STORE_PRODUCTS,
  type StoreProduct,
} from '@/lib/store-catalog';

export interface StoreOrderRecord {
  orderId: string;
  customerId?: string;
  customerName: string;
  mobile: string;
  address: string;
  cityState: string;
  pincode: string;
  email?: string;
  rxNote?: string;
  rxAttachment?: string;
  couponCode?: string;
  discountAmount?: number;
  paymentMethod: string;
  paymentStatus: string;
  paymentReference?: string;
  fulfillmentStatus: 'NEW' | 'PACKED' | 'DISPATCHED' | 'DELIVERED';
  totalAmount: number;
  items: { id: string; name: string; quantity: number; unitPrice: number; lineTotal: number }[];
  createdAt: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  mobile: string;
  email: string;
  passwordHash: string;
  savedAddress?: string;
  cityState?: string;
  pincode?: string;
  createdAt: string;
}

export interface SupportTicketRecord {
  ticketId: string;
  customerId?: string;
  name: string;
  phone: string;
  email?: string;
  orderId?: string;
  subject: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  adminReply?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CouponRecord {
  code: string;
  discountType: 'flat' | 'percent';
  value: number;
  minOrder: number;
  active: boolean;
}

interface PersistedState {
  products: StoreProduct[];
  orders: StoreOrderRecord[];
  customers: CustomerRecord[];
  tickets: SupportTicketRecord[];
  coupons: CouponRecord[];
}

const STATE_FILE = path.join('/tmp', 'insulin-inside-store-state-v2.json');
const KV_KEY = 'insulin-inside:store-state:v2';

declare global {
  var __II_STORE_STATE_V2__: PersistedState | undefined;
}

function defaultState(): PersistedState {
  return {
    products: ALL_STORE_PRODUCTS.map((p) => ({ ...p, listed: p.listed ?? true })),
    orders: [],
    customers: [],
    tickets: [],
    coupons: [],
  };
}

function hasSupabase(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url, key };
}

function hasRedisKv(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url, token };
}

export function getPersistenceMode(): 'supabase' | 'kv' | 'ephemeral' {
  if (hasSupabase()) return 'supabase';
  if (hasRedisKv()) return 'kv';
  return 'ephemeral';
}

async function kvGetState(): Promise<PersistedState | null> {
  const kv = hasRedisKv();
  if (!kv) return null;
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: string | null };
    if (!data.result) return null;
    return JSON.parse(data.result) as PersistedState;
  } catch {
    return null;
  }
}

async function kvSetState(state: PersistedState): Promise<void> {
  const kv = hasRedisKv();
  if (!kv) return;
  try {
    await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(JSON.stringify(state)),
    });
  } catch {
    // non-fatal
  }
}

async function supabaseFetch<T>(
  table: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  query = '',
  body?: unknown
): Promise<T | null> {
  const creds = hasSupabase();
  if (!creds) return null;
  try {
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
  } catch {
    return null;
  }
}

async function loadState(): Promise<PersistedState> {
  if (hasRedisKv()) {
    const remote = await kvGetState();
    if (remote && Array.isArray(remote.products) && remote.products.length > 0) {
      globalThis.__II_STORE_STATE_V2__ = {
        products: remote.products,
        orders: remote.orders ?? [],
        customers: remote.customers ?? [],
        tickets: remote.tickets ?? [],
        coupons: remote.coupons ?? [],
      };
      return globalThis.__II_STORE_STATE_V2__;
    }
  }

  if (globalThis.__II_STORE_STATE_V2__) {
    return globalThis.__II_STORE_STATE_V2__;
  }

  try {
    const raw = await fs.readFile(STATE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (Array.isArray(parsed.products) && parsed.products.length > 0) {
      globalThis.__II_STORE_STATE_V2__ = {
        products: parsed.products,
        orders: parsed.orders ?? [],
        customers: parsed.customers ?? [],
        tickets: parsed.tickets ?? [],
        coupons: parsed.coupons ?? [],
      };
      return globalThis.__II_STORE_STATE_V2__;
    }
  } catch {
    // First boot
  }

  const seeded = defaultState();
  globalThis.__II_STORE_STATE_V2__ = seeded;
  return seeded;
}

async function saveState(state: PersistedState): Promise<void> {
  globalThis.__II_STORE_STATE_V2__ = state;
  await Promise.allSettled([
    fs.writeFile(STATE_FILE, JSON.stringify(state), 'utf8'),
    kvSetState(state),
  ]);
}

// ---------- PRODUCTS ----------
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

  await supabaseFetch('store_products', 'POST', 'on_conflict=id', clean);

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
  await supabaseFetch('store_products', 'PATCH', `id=eq.${encodeURIComponent(productId)}`, patch);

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
  await supabaseFetch('store_products', 'DELETE', `id=eq.${encodeURIComponent(productId)}`);

  const state = await loadState();
  const before = state.products.length;
  state.products = state.products.filter((p) => p.id !== productId);
  if (state.products.length === before) return false;
  await saveState(state);
  return true;
}

// ---------- CUSTOMERS ----------
export async function findCustomerByEmailOrMobile(identifier: string): Promise<CustomerRecord | null> {
  const clean = identifier.trim().toLowerCase();
  const digits = identifier.replace(/\D/g, '').slice(-10);

  const supa = await supabaseFetch<CustomerRecord[]>(
    'store_customers',
    'GET',
    `or=(email.eq.${encodeURIComponent(clean)},mobile.eq.${encodeURIComponent(digits || clean)})&limit=1`
  );
  if (supa && supa.length > 0) return supa[0];

  const state = await loadState();
  return (
    state.customers.find(
      (c) => c.email.toLowerCase() === clean || (digits && c.mobile.replace(/\D/g, '').slice(-10) === digits)
    ) ?? null
  );
}

export async function findCustomerById(customerId: string): Promise<CustomerRecord | null> {
  const supa = await supabaseFetch<CustomerRecord[]>(
    'store_customers',
    'GET',
    `id=eq.${encodeURIComponent(customerId)}&limit=1`
  );
  if (supa && supa.length > 0) return supa[0];

  const state = await loadState();
  return state.customers.find((c) => c.id === customerId) ?? null;
}

export async function createCustomer(customer: CustomerRecord): Promise<CustomerRecord> {
  await supabaseFetch('store_customers', 'POST', '', customer);
  const state = await loadState();
  state.customers.unshift(customer);
  await saveState(state);
  return customer;
}

export async function updateCustomerProfile(
  customerId: string,
  patch: Partial<Pick<CustomerRecord, 'name' | 'savedAddress' | 'cityState' | 'pincode'>>
): Promise<CustomerRecord | null> {
  await supabaseFetch('store_customers', 'PATCH', `id=eq.${encodeURIComponent(customerId)}`, patch);
  const state = await loadState();
  const idx = state.customers.findIndex((c) => c.id === customerId);
  if (idx === -1) return null;
  state.customers[idx] = { ...state.customers[idx], ...patch };
  await saveState(state);
  return state.customers[idx];
}

// ---------- ORDERS ----------
export async function recordStoreOrder(order: StoreOrderRecord): Promise<void> {
  await supabaseFetch('store_orders', 'POST', '', order);

  const state = await loadState();
  state.orders.unshift(order);

  for (const item of order.items) {
    const prod = state.products.find((p) => p.id === item.id);
    if (prod) {
      const nextQty = Math.max(0, prod.stockQty - item.quantity);
      prod.stockQty = nextQty;
      await supabaseFetch('store_products', 'PATCH', `id=eq.${encodeURIComponent(item.id)}`, {
        stockQty: nextQty,
      });
    }
  }

  // Save latest delivery address on logged-in customer profile automatically
  if (order.customerId) {
    const cust = state.customers.find((c) => c.id === order.customerId);
    if (cust) {
      cust.savedAddress = order.address;
      cust.cityState = order.cityState;
      cust.pincode = order.pincode;
      await supabaseFetch(
        'store_customers',
        'PATCH',
        `id=eq.${encodeURIComponent(order.customerId)}`,
        { savedAddress: order.address, cityState: order.cityState, pincode: order.pincode }
      );
    }
  }

  await saveState(state);
}

export async function getAllOrders(): Promise<StoreOrderRecord[]> {
  const supaRows = await supabaseFetch<StoreOrderRecord[]>(
    'store_orders',
    'GET',
    'order=createdAt.desc&limit=200'
  );
  if (supaRows) return supaRows;

  const state = await loadState();
  return state.orders;
}

export async function getCustomerOrders(customerId: string, mobile?: string): Promise<StoreOrderRecord[]> {
  const all = await getAllOrders();
  const m = mobile?.replace(/\D/g, '').slice(-10);
  return all.filter(
    (o) =>
      o.customerId === customerId ||
      (m && o.mobile.replace(/\D/g, '').slice(-10) === m)
  );
}

export async function lookupCustomerOrders(query: string): Promise<StoreOrderRecord[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const digits = q.replace(/\D/g, '').slice(-10);
  const orders = await getAllOrders();
  return orders.filter(
    (o) =>
      o.orderId.toLowerCase() === q ||
      (digits.length >= 4 && o.mobile.replace(/\D/g, '').endsWith(digits))
  );
}

export async function updateOrderStatus(
  orderId: string,
  fulfillmentStatus: StoreOrderRecord['fulfillmentStatus']
): Promise<StoreOrderRecord | null> {
  await supabaseFetch('store_orders', 'PATCH', `orderId=eq.${encodeURIComponent(orderId)}`, {
    fulfillmentStatus,
  });

  const state = await loadState();
  const ord = state.orders.find((o) => o.orderId === orderId);
  if (!ord) return null;
  ord.fulfillmentStatus = fulfillmentStatus;
  await saveState(state);
  return ord;
}

// ---------- SUPPORT TICKETS ----------
export async function createSupportTicket(ticket: SupportTicketRecord): Promise<SupportTicketRecord> {
  await supabaseFetch('store_tickets', 'POST', '', ticket);
  const state = await loadState();
  state.tickets.unshift(ticket);
  await saveState(state);
  return ticket;
}

export async function getAllTickets(): Promise<SupportTicketRecord[]> {
  const supa = await supabaseFetch<SupportTicketRecord[]>(
    'store_tickets',
    'GET',
    'order=createdAt.desc&limit=200'
  );
  if (supa) return supa;
  const state = await loadState();
  return state.tickets;
}

export async function getCustomerTickets(customerId: string, phone?: string): Promise<SupportTicketRecord[]> {
  const all = await getAllTickets();
  const p = phone?.replace(/\D/g, '').slice(-10);
  return all.filter(
    (t) =>
      t.customerId === customerId ||
      (p && t.phone.replace(/\D/g, '').slice(-10) === p)
  );
}

export async function updateSupportTicket(
  ticketId: string,
  patch: Partial<Pick<SupportTicketRecord, 'status' | 'adminReply'>>
): Promise<SupportTicketRecord | null> {
  const updatedPatch = { ...patch, updatedAt: new Date().toISOString() };
  await supabaseFetch('store_tickets', 'PATCH', `ticketId=eq.${encodeURIComponent(ticketId)}`, updatedPatch);
  const state = await loadState();
  const t = state.tickets.find((item) => item.ticketId === ticketId);
  if (!t) return null;
  if (patch.status) t.status = patch.status;
  if (patch.adminReply !== undefined) t.adminReply = patch.adminReply;
  t.updatedAt = updatedPatch.updatedAt;
  await saveState(state);
  return t;
}

// ---------- COUPONS ----------
export async function getAllCoupons(): Promise<CouponRecord[]> {
  const supa = await supabaseFetch<CouponRecord[]>('store_coupons', 'GET', '');
  if (supa) return supa;
  const state = await loadState();
  return state.coupons;
}

export async function upsertCoupon(coupon: CouponRecord): Promise<CouponRecord> {
  const clean: CouponRecord = {
    code: coupon.code.trim().toUpperCase(),
    discountType: coupon.discountType,
    value: Math.max(0, Math.round(coupon.value)),
    minOrder: Math.max(0, Math.round(coupon.minOrder)),
    active: coupon.active,
  };
  await supabaseFetch('store_coupons', 'POST', 'on_conflict=code', clean);
  const state = await loadState();
  const idx = state.coupons.findIndex((c) => c.code === clean.code);
  if (idx >= 0) state.coupons[idx] = clean;
  else state.coupons.unshift(clean);
  await saveState(state);
  return clean;
}

export async function deleteCoupon(code: string): Promise<void> {
  const clean = code.trim().toUpperCase();
  await supabaseFetch('store_coupons', 'DELETE', `code=eq.${encodeURIComponent(clean)}`);
  const state = await loadState();
  state.coupons = state.coupons.filter((c) => c.code !== clean);
  await saveState(state);
}

export async function evaluateCoupon(code: string, subtotalInr: number): Promise<{
  valid: boolean;
  discountAmount: number;
  message: string;
  code?: string;
}> {
  const clean = code.trim().toUpperCase();
  if (!clean) return { valid: false, discountAmount: 0, message: 'Enter a promo code.' };
  const coupons = await getAllCoupons();
  const found = coupons.find((c) => c.code === clean && c.active);
  if (!found) {
    return { valid: false, discountAmount: 0, message: 'Promo code is invalid or expired.' };
  }
  if (subtotalInr < found.minOrder) {
    return {
      valid: false,
      discountAmount: 0,
      message: `Minimum order ₹${found.minOrder.toLocaleString('en-IN')} required for ${found.code}.`,
    };
  }
  const discount =
    found.discountType === 'percent'
      ? Math.round((subtotalInr * found.value) / 100)
      : found.value;
  const clamped = Math.min(subtotalInr - 1, Math.max(0, discount));
  return {
    valid: true,
    code: found.code,
    discountAmount: clamped,
    message: `Applied ${found.code}: -₹${clamped.toLocaleString('en-IN')}`,
  };
}
