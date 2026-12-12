import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ALL_STORE_PRODUCTS,
  type StoreProduct,
} from '@/lib/store-catalog';

export type RxVerificationStatus =
  | 'NOT_REQUIRED'
  | 'ABSENT_RX'
  | 'PENDING_RX'
  | 'APPROVED'
  | 'REJECTED';

export interface StoreOrderRecord {
  orderId: string;
  customerId?: string;
  customerName: string;
  mobile: string;
  address: string;
  cityState: string;
  pincode: string;
  email?: string;
  rxRequired?: boolean;
  rxNote?: string;
  rxAttachment?: string;
  rxVerificationStatus: RxVerificationStatus;
  rxReviewedBy?: string;
  rxReviewedAt?: string;
  rxDecisionNotes?: string;
  couponCode?: string;
  discountAmount?: number;
  paymentMethod: string;
  paymentStatus: 'PENDING_PAYMENT' | 'PAID' | 'PAY_ON_DELIVERY' | 'UPI_PAYMENT_SUBMITTED' | 'PAYMENT_FAILED';
  razorpayOrderId?: string;
  paymentReference?: string;
  fulfillmentStatus: 'NEW' | 'PACKED' | 'DISPATCHED' | 'DELIVERED';
  totalAmount: number;
  deliveryEta?: string;
  dispatchWindow?: string;
  items: { id: string; name: string; quantity: number; unitPrice: number; lineTotal: number }[];
  createdAt: string;
  updatedAt?: string;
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
  reconciledEventIds: string[];
}

const STATE_FILE = path.join('/tmp', 'insulin-inside-store-state-v3.json');
const KV_KEY = 'insulin-inside:store-state:v3';

declare global {
  var __II_STORE_STATE_V3__: PersistedState | undefined;
  var __II_STORE_MUTEX__: Promise<void> | undefined;
}

async function withStateLock<T>(fn: () => Promise<T>): Promise<T> {
  const previous = globalThis.__II_STORE_MUTEX__ ?? Promise.resolve();
  let release!: () => void;
  globalThis.__II_STORE_MUTEX__ = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous.catch(() => {});
  try {
    return await fn();
  } finally {
    release();
  }
}

function defaultState(): PersistedState {
  return {
    products: ALL_STORE_PRODUCTS.map((p) => ({ ...p, listed: p.listed ?? true })),
    orders: [],
    customers: [],
    tickets: [],
    coupons: [],
    reconciledEventIds: [],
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
  const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
    headers: { Authorization: `Bearer ${kv.token}` },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`KV read failed (${res.status})`);
  const data = (await res.json()) as { result?: string | null };
  if (!data.result) return null;
  return JSON.parse(data.result) as PersistedState;
}

async function kvSetState(state: PersistedState): Promise<void> {
  const kv = hasRedisKv();
  if (!kv) return;
  const res = await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(JSON.stringify(state)),
  });
  if (!res.ok) throw new Error(`KV write failed (${res.status})`);
}

async function supabaseFetch<T>(
  table: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  query = '',
  body?: unknown
): Promise<{ configured: boolean; data: T | null }> {
  const creds = hasSupabase();
  if (!creds) return { configured: false, data: null };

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
  if (!res.ok) {
    throw new Error(`Supabase ${method} ${table} failed (${res.status})`);
  }
  return { configured: true, data: (await res.json()) as T };
}

async function loadState(): Promise<PersistedState> {
  if (hasRedisKv()) {
    const remote = await kvGetState();
    if (remote && Array.isArray(remote.products) && remote.products.length > 0) {
      globalThis.__II_STORE_STATE_V3__ = {
        products: remote.products,
        orders: remote.orders ?? [],
        customers: remote.customers ?? [],
        tickets: remote.tickets ?? [],
        coupons: remote.coupons ?? [],
        reconciledEventIds: remote.reconciledEventIds ?? [],
      };
      return globalThis.__II_STORE_STATE_V3__;
    }
  }

  if (globalThis.__II_STORE_STATE_V3__) {
    return globalThis.__II_STORE_STATE_V3__;
  }

  try {
    const raw = await fs.readFile(STATE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (Array.isArray(parsed.products) && parsed.products.length > 0) {
      globalThis.__II_STORE_STATE_V3__ = {
        products: parsed.products,
        orders: parsed.orders ?? [],
        customers: parsed.customers ?? [],
        tickets: parsed.tickets ?? [],
        coupons: parsed.coupons ?? [],
        reconciledEventIds: parsed.reconciledEventIds ?? [],
      };
      return globalThis.__II_STORE_STATE_V3__;
    }
  } catch {
    // First boot in worker
  }

  const seeded = defaultState();
  globalThis.__II_STORE_STATE_V3__ = seeded;
  return seeded;
}

async function saveState(state: PersistedState): Promise<void> {
  if (hasRedisKv()) {
    await kvSetState(state);
  }
  globalThis.__II_STORE_STATE_V3__ = state;
  await fs.writeFile(STATE_FILE, JSON.stringify(state), 'utf8').catch(() => {});
}

// ---------- PRODUCTS ----------
export async function getAllAdminProducts(): Promise<StoreProduct[]> {
  try {
    const supa = await supabaseFetch<StoreProduct[]>('store_products', 'GET', 'order=category.asc');
    if (supa.configured && supa.data && supa.data.length > 0) return supa.data;
  } catch {
    // Fallback if schema table isn't initialized yet
  }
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
  return withStateLock(async () => {
    const clean: StoreProduct = {
      ...input,
      listed: input.listed ?? true,
      stockQty: Math.max(0, Math.floor(Number(input.stockQty) || 0)),
      price: Math.max(1, Math.round(Number(input.price) || 0)),
      mrp: Math.max(1, Math.round(Number(input.mrp) || Number(input.price) || 1)),
    };

    if (hasSupabase()) {
      await supabaseFetch('store_products', 'POST', 'on_conflict=id', clean);
    }

    const state = await loadState();
    const idx = state.products.findIndex((p) => p.id === clean.id);
    if (idx >= 0) {
      state.products[idx] = clean;
    } else {
      state.products.unshift(clean);
    }
    await saveState(state);
    return clean;
  });
}

export async function patchAdminProduct(
  productId: string,
  patch: Partial<StoreProduct>
): Promise<StoreProduct | null> {
  return withStateLock(async () => {
    if (hasSupabase()) {
      await supabaseFetch('store_products', 'PATCH', `id=eq.${encodeURIComponent(productId)}`, patch);
    }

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
  });
}

export async function deleteAdminProduct(productId: string): Promise<boolean> {
  return withStateLock(async () => {
    if (hasSupabase()) {
      await supabaseFetch('store_products', 'DELETE', `id=eq.${encodeURIComponent(productId)}`);
    }
    const state = await loadState();
    const before = state.products.length;
    state.products = state.products.filter((p) => p.id !== productId);
    if (state.products.length === before) return false;
    await saveState(state);
    return true;
  });
}

// ---------- CUSTOMERS ----------
export async function findCustomerByEmailOrMobile(identifier: string): Promise<CustomerRecord | null> {
  const clean = identifier.trim().toLowerCase();
  const digits = identifier.replace(/\D/g, '').slice(-10);

  if (hasSupabase()) {
    const supa = await supabaseFetch<CustomerRecord[]>(
      'store_customers',
      'GET',
      `or=(email.eq.${encodeURIComponent(clean)},mobile.eq.${encodeURIComponent(digits || clean)})&limit=1`
    );
    if (supa.data && supa.data.length > 0) return supa.data[0];
  }

  const state = await loadState();
  return (
    state.customers.find(
      (c) => c.email.toLowerCase() === clean || (digits && c.mobile.replace(/\D/g, '').slice(-10) === digits)
    ) ?? null
  );
}

export async function findCustomerById(customerId: string): Promise<CustomerRecord | null> {
  if (hasSupabase()) {
    const supa = await supabaseFetch<CustomerRecord[]>(
      'store_customers',
      'GET',
      `id=eq.${encodeURIComponent(customerId)}&limit=1`
    );
    if (supa.data && supa.data.length > 0) return supa.data[0];
  }
  const state = await loadState();
  return state.customers.find((c) => c.id === customerId) ?? null;
}

export async function createCustomer(customer: CustomerRecord): Promise<CustomerRecord> {
  return withStateLock(async () => {
    if (hasSupabase()) {
      await supabaseFetch('store_customers', 'POST', '', customer);
    }
    const state = await loadState();
    state.customers.unshift(customer);
    await saveState(state);
    return customer;
  });
}

export async function updateCustomerProfile(
  customerId: string,
  patch: Partial<Pick<CustomerRecord, 'name' | 'savedAddress' | 'cityState' | 'pincode'>>
): Promise<CustomerRecord | null> {
  return withStateLock(async () => {
    if (hasSupabase()) {
      await supabaseFetch('store_customers', 'PATCH', `id=eq.${encodeURIComponent(customerId)}`, patch);
    }
    const state = await loadState();
    const idx = state.customers.findIndex((c) => c.id === customerId);
    if (idx === -1) return null;
    state.customers[idx] = { ...state.customers[idx], ...patch };
    await saveState(state);
    return state.customers[idx];
  });
}

// Pending orders hold stock in the shared snapshot until payment or timeout.
// This lock serialises one process only. Cross-worker writes still need a DB transaction.
const HOLD_MS = 15 * 60 * 1000;

function planStock(state: PersistedState, order: StoreOrderRecord) {
  const now = Date.now();
  const held = new Map<string, number>();
  for (const pending of state.orders) {
    if (pending === order || pending.paymentStatus !== 'PENDING_PAYMENT') continue;
    if (!(Date.parse(pending.createdAt) + HOLD_MS > now)) continue;
    for (const item of pending.items) {
      held.set(item.id, (held.get(item.id) ?? 0) + item.quantity);
    }
  }
  const requested = new Map<string, number>();
  for (const item of order.items) {
    if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) throw new Error('Invalid quantity');
    requested.set(item.id, (requested.get(item.id) ?? 0) + item.quantity);
  }
  return Array.from(requested, ([id, quantity]) => {
    const product = state.products.find(p => p.id === id);
    if (!product) throw new Error('Unknown product');
    const available = product.stockQty - (held.get(id) ?? 0);
    if (quantity > available) {
      throw new Error('Available units for ' + product.name + ': ' + Math.max(0, available) + '. Pending payments hold stock for up to 15 minutes.');
    }
    return { product, nextQty: product.stockQty - quantity };
  });
}

export async function commitAtomicDirectOrder(order: StoreOrderRecord): Promise<StoreOrderRecord> {
  return withStateLock(async () => {
    const state = await loadState();

    const decrements = planStock(state, order);

    // 2. Apply decrements and insert order in Supabase if configured (with rollback on error)
    if (hasSupabase()) {
      await supabaseFetch('store_orders', 'POST', '', order);
      try {
        for (const d of decrements) {
          await supabaseFetch('store_products', 'PATCH', `id=eq.${encodeURIComponent(d.product.id)}`, {
            stockQty: d.nextQty,
          });
        }
      } catch (err) {
        await supabaseFetch('store_orders', 'DELETE', `orderId=eq.${encodeURIComponent(order.orderId)}`).catch(() => {});
        throw err;
      }
    }

    // 3. Commit in-memory / KV state atomically
    for (const d of decrements) {
      d.product.stockQty = d.nextQty;
    }
    state.orders.unshift(order);

    if (order.customerId) {
      const cust = state.customers.find((c) => c.id === order.customerId);
      if (cust) {
        cust.savedAddress = order.address;
        cust.cityState = order.cityState;
        cust.pincode = order.pincode;
      }
    }

    await saveState(state);
    return order;
  });
}

export async function createPendingGatewayOrder(order: StoreOrderRecord): Promise<StoreOrderRecord> {
  return withStateLock(async () => {
    const state = await loadState();

    planStock(state, order);

    if (hasSupabase()) {
      await supabaseFetch('store_orders', 'POST', '', order);
    }
    state.orders.unshift(order);
    await saveState(state);
    return order;
  });
}

export async function reconcilePaidOrder(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  eventId?: string;
}): Promise<{ order: StoreOrderRecord | null; alreadyReconciled: boolean }> {
  return withStateLock(async () => {
    const state = await loadState();

    if (params.eventId && state.reconciledEventIds.includes(params.eventId)) {
      const existing = state.orders.find((o) => o.razorpayOrderId === params.razorpayOrderId) ?? null;
      return { order: existing, alreadyReconciled: true };
    }

    const order = state.orders.find((o) => o.razorpayOrderId === params.razorpayOrderId);
    if (!order) {
      return { order: null, alreadyReconciled: false };
    }

    if (order.paymentStatus === 'PAID') {
      if (params.eventId) {
        state.reconciledEventIds.push(params.eventId);
        await saveState(state);
      }
      return { order, alreadyReconciled: true };
    }

    // A late capture must not silently oversell or deduct a partial basket.
    const decrements = planStock(state, order);
    if (hasSupabase()) {
      for (const { product, nextQty } of decrements) {
        await supabaseFetch('store_products', 'PATCH', 'id=eq.' + encodeURIComponent(product.id), {
          stockQty: nextQty,
        });
      }
    }

    const paid = { ...order };
    paid.paymentStatus = 'PAID';
    paid.paymentMethod = 'Razorpay Online (UPI / Card / NetBanking)';
    paid.paymentReference = params.razorpayPaymentId;
    paid.updatedAt = new Date().toISOString();

    if (hasSupabase()) {
      await supabaseFetch(
        'store_orders',
        'PATCH',
        `orderId=eq.${encodeURIComponent(paid.orderId)}`,
        {
          paymentStatus: 'PAID',
          paymentMethod: paid.paymentMethod,
          paymentReference: paid.paymentReference,
        }
      );
    }

    for (const { product, nextQty } of decrements) product.stockQty = nextQty;
    Object.assign(order, paid);
    if (params.eventId) {
      state.reconciledEventIds.push(params.eventId);
    }
    await saveState(state);
    return { order, alreadyReconciled: false };
  });
}

export async function findOrderByIdOrRazorpayId(id: string): Promise<StoreOrderRecord | null> {
  const clean = id.trim();
  const orders = await getAllOrders();
  return orders.find((o) => o.orderId === clean || o.razorpayOrderId === clean) ?? null;
}

export async function getAllOrders(): Promise<StoreOrderRecord[]> {
  if (hasSupabase()) {
    try {
      const supa = await supabaseFetch<StoreOrderRecord[]>(
        'store_orders',
        'GET',
        'order=createdAt.desc&limit=200'
      );
      if (supa.data) return supa.data;
    } catch {
      // Fallback
    }
  }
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
      (o.razorpayOrderId && o.razorpayOrderId.toLowerCase() === q) ||
      (digits.length >= 6 && o.mobile.replace(/\D/g, '').endsWith(digits))
  );
}

// Pharmacist Prescription Verification Decision (C03)
export async function verifyOrderPrescription(
  orderId: string,
  decision: 'APPROVED' | 'REJECTED',
  reviewerName: string,
  notes = ''
): Promise<StoreOrderRecord | null> {
  return withStateLock(async () => {
    const state = await loadState();
    const ord = state.orders.find((o) => o.orderId === orderId);
    if (!ord) return null;

    ord.rxVerificationStatus = decision;
    ord.rxReviewedBy = reviewerName.trim();
    ord.rxReviewedAt = new Date().toISOString();
    ord.rxDecisionNotes = notes.trim();
    ord.updatedAt = new Date().toISOString();

    if (hasSupabase()) {
      await supabaseFetch('store_orders', 'PATCH', `orderId=eq.${encodeURIComponent(orderId)}`, {
        rxVerificationStatus: ord.rxVerificationStatus,
        rxReviewedBy: ord.rxReviewedBy,
        rxReviewedAt: ord.rxReviewedAt,
        rxDecisionNotes: ord.rxDecisionNotes,
      });
    }

    await saveState(state);
    return ord;
  });
}

// Strict Dispatch Gate enforcing Rx & Payment checks (C03)
export async function updateOrderStatus(
  orderId: string,
  fulfillmentStatus: StoreOrderRecord['fulfillmentStatus']
): Promise<StoreOrderRecord | null> {
  return withStateLock(async () => {
    const state = await loadState();
    const ord = state.orders.find((o) => o.orderId === orderId);
    if (!ord) return null;

    if (fulfillmentStatus !== 'NEW') {
      if (ord.paymentStatus === 'PENDING_PAYMENT' || ord.paymentStatus === 'PAYMENT_FAILED') {
        throw new Error('Cannot pack or ship an unpaid pending payment order.');
      }
      if (
        ord.rxVerificationStatus !== 'NOT_REQUIRED' &&
        ord.rxVerificationStatus !== 'APPROVED'
      ) {
        throw new Error(
          `Pharmacist approval required before packing or dispatch (current Rx status: ${ord.rxVerificationStatus}).`
        );
      }
    }

    ord.fulfillmentStatus = fulfillmentStatus;
    ord.updatedAt = new Date().toISOString();

    if (hasSupabase()) {
      await supabaseFetch('store_orders', 'PATCH', `orderId=eq.${encodeURIComponent(orderId)}`, {
        fulfillmentStatus,
      });
    }

    await saveState(state);
    return ord;
  });
}

// ---------- SUPPORT TICKETS ----------
export async function createSupportTicket(ticket: SupportTicketRecord): Promise<SupportTicketRecord> {
  return withStateLock(async () => {
    if (hasSupabase()) {
      await supabaseFetch('store_tickets', 'POST', '', ticket);
    }
    const state = await loadState();
    state.tickets.unshift(ticket);
    await saveState(state);
    return ticket;
  });
}

export async function getAllTickets(): Promise<SupportTicketRecord[]> {
  if (hasSupabase()) {
    try {
      const supa = await supabaseFetch<SupportTicketRecord[]>(
        'store_tickets',
        'GET',
        'order=createdAt.desc&limit=200'
      );
      if (supa.data) return supa.data;
    } catch {
      // Fallback
    }
  }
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
  return withStateLock(async () => {
    const updatedPatch = { ...patch, updatedAt: new Date().toISOString() };
    if (hasSupabase()) {
      await supabaseFetch(
        'store_tickets',
        'PATCH',
        `ticketId=eq.${encodeURIComponent(ticketId)}`,
        updatedPatch
      );
    }
    const state = await loadState();
    const t = state.tickets.find((item) => item.ticketId === ticketId);
    if (!t) return null;
    if (patch.status) t.status = patch.status;
    if (patch.adminReply !== undefined) t.adminReply = patch.adminReply;
    t.updatedAt = updatedPatch.updatedAt;
    await saveState(state);
    return t;
  });
}

// ---------- COUPONS ----------
export async function getAllCoupons(): Promise<CouponRecord[]> {
  if (hasSupabase()) {
    try {
      const supa = await supabaseFetch<CouponRecord[]>('store_coupons', 'GET', '');
      if (supa.data) return supa.data;
    } catch {
      // Fallback
    }
  }
  const state = await loadState();
  return state.coupons;
}

export async function upsertCoupon(coupon: CouponRecord): Promise<CouponRecord> {
  return withStateLock(async () => {
    const clean: CouponRecord = {
      code: coupon.code.trim().toUpperCase(),
      discountType: coupon.discountType,
      value: Math.max(0, Math.round(coupon.value)),
      minOrder: Math.max(0, Math.round(coupon.minOrder)),
      active: coupon.active,
    };
    if (hasSupabase()) {
      await supabaseFetch('store_coupons', 'POST', 'on_conflict=code', clean);
    }
    const state = await loadState();
    const idx = state.coupons.findIndex((c) => c.code === clean.code);
    if (idx >= 0) state.coupons[idx] = clean;
    else state.coupons.unshift(clean);
    await saveState(state);
    return clean;
  });
}

export async function deleteCoupon(code: string): Promise<void> {
  return withStateLock(async () => {
    const clean = code.trim().toUpperCase();
    if (hasSupabase()) {
      await supabaseFetch('store_coupons', 'DELETE', `code=eq.${encodeURIComponent(clean)}`);
    }
    const state = await loadState();
    state.coupons = state.coupons.filter((c) => c.code !== clean);
    await saveState(state);
  });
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
