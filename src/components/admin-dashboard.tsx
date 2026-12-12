'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  Copy,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  DiabetesTarget,
  StoreCategory,
  StoreProduct,
} from '@/lib/store-catalog';
import type {
  CouponRecord,
  StoreOrderRecord,
  SupportTicketRecord,
} from '@/lib/inventory-store';

const CATEGORIES: StoreCategory[] = [
  'CGM Sensors',
  'Insulins',
  'Oral Diabetes Care',
  'Needles & Test Strips',
  'Insulin Coolers & Hypo Care',
];

const TARGETS: DiabetesTarget[] = [
  'Both T1D & T2D',
  'Type 1 (T1D / TD1)',
  'Type 2 (T2D)',
];

function compressFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = document.createElement('img');
      img.onload = () => {
        const maxDim = 640;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(String(reader.result));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

function emptyDraft(): StoreProduct {
  return {
    id: '',
    name: '',
    brand: '',
    category: 'CGM Sensors',
    target: 'Both T1D & T2D',
    price: 3000,
    mrp: 3500,
    unitLabel: '1 Pack',
    tagline: '',
    description: '',
    highlights: ['All Taxes & Pan-India Delivery Included', '100% Genuine Sealed Batch'],
    prescriptionRequired: false,
    coldChain: false,
    storageTempRange: '4°C–25°C',
    image: '/store/insulin-coldchain.jpg',
    stockQty: 25,
    listed: true,
    manufacturer: '',
    composition: '',
    seoKeywords: [],
  };
}

export function AdminDashboard({
  adminEmail,
  persistenceMode,
  initialProducts,
  initialOrders,
  initialTickets,
  initialCoupons,
}: {
  adminEmail: string;
  persistenceMode: 'supabase' | 'kv' | 'ephemeral';
  initialProducts: StoreProduct[];
  initialOrders: StoreOrderRecord[];
  initialTickets: SupportTicketRecord[];
  initialCoupons: CouponRecord[];
}) {
  const router = useRouter();
  const [products, setProducts] = useState<StoreProduct[]>(initialProducts);
  const [orders, setOrders] = useState<StoreOrderRecord[]>(initialOrders);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>(initialTickets);
  const [coupons, setCoupons] = useState<CouponRecord[]>(initialCoupons);

  const [tab, setTab] = useState<'inventory' | 'orders' | 'tickets' | 'coupons'>('inventory');
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'in' | 'low' | 'out'>('all');
  const [toast, setToast] = useState<string>('');
  const [copiedStock, setCopiedStock] = useState(false);
  const [editing, setEditing] = useState<StoreProduct | null>(null);
  const [isNewModal, setIsNewModal] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [rxPreview, setRxPreview] = useState<string | null>(null);

  // Coupon form state
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'flat' | 'percent'>('flat');
  const [couponVal, setCouponVal] = useState(100);
  const [couponMin, setCouponMin] = useState(1000);

  // Ticket reply draft map
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const stats = useMemo(() => {
    const listedCount = products.filter((p) => p.listed !== false).length;
    const totalUnits = products.reduce((s, p) => s + (p.stockQty || 0), 0);
    const lowCount = products.filter((p) => p.stockQty > 0 && p.stockQty <= 8).length;
    const outCount = products.filter((p) => (p.stockQty || 0) <= 0).length;
    return { listedCount, totalUnits, lowCount, outCount };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.composition.toLowerCase().includes(q);
      const sOk =
        stockFilter === 'all' ||
        (stockFilter === 'in' && p.stockQty > 8) ||
        (stockFilter === 'low' && p.stockQty > 0 && p.stockQty <= 8) ||
        (stockFilter === 'out' && p.stockQty <= 0);
      return qOk && sOk;
    });
  }, [products, search, stockFilter]);

  const patchProduct = async (productId: string, patch: Partial<StoreProduct>) => {
    setSavingId(productId);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Update failed');
        return;
      }
      setProducts((prev) => prev.map((p) => (p.id === productId ? data.product : p)));
      showToast(`Saved ${data.product.name}`);
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteProduct = async (productId: string, name: string) => {
    if (!confirm(`Delete "${name}" from catalog?`)) return;
    setSavingId(productId);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== productId));
        showToast(`Deleted ${name}`);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingId(editing.id || 'new');
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editing,
          price: Number(editing.price),
          mrp: Number(editing.mrp),
          stockQty: Math.max(0, Math.floor(Number(editing.stockQty) || 0)),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to save product');
        return;
      }
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === data.product.id);
        return exists
          ? prev.map((p) => (p.id === data.product.id ? data.product : p))
          : [data.product, ...prev];
      });
      setEditing(null);
      setIsNewModal(false);
      showToast(`Saved ${data.product.name}`);
    } finally {
      setSavingId(null);
    }
  };

  const handleCopyStockSummary = async () => {
    const lines = [
      '*Insulin Inside — Live Inventory & Price List*',
      `Listed SKUs: ${stats.listedCount} | Total Units Ready: ${stats.totalUnits}`,
      '',
      ...products
        .filter((p) => p.listed !== false)
        .map((p) => {
          const status = p.stockQty > 0 ? `${p.stockQty} qty available` : 'OUT OF STOCK';
          return `• ${p.name} — ₹${p.price.toLocaleString('en-IN')} [${status}]`;
        }),
    ];
    await navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
    setCopiedStock(true);
    setTimeout(() => setCopiedStock(false), 2500);
    showToast('Copied live inventory summary to clipboard');
  };

  const handleExportCsv = () => {
    const header = ['ID', 'Name', 'Brand', 'Category', 'Price_INR', 'MRP_INR', 'Available_Qty', 'Status', 'Listed'];
    const rows = products.map((p) => [
      p.id,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.brand.replace(/"/g, '""')}"`,
      `"${p.category}"`,
      p.price,
      p.mrp,
      p.stockQty,
      p.stockQty > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
      p.listed !== false ? 'YES' : 'HIDDEN',
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `insulin-inside-stock-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOrderStatusChange = async (
    orderId: string,
    fulfillmentStatus: StoreOrderRecord['fulfillmentStatus']
  ) => {
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, fulfillmentStatus }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? data.order : o)));
      showToast(`Order ${orderId} updated to ${fulfillmentStatus}`);
    } else {
      showToast(data.error || 'Could not update order status');
    }
  };

  const handleVerifyRx = async (orderId: string, decision: 'APPROVED' | 'REJECTED') => {
    const reviewerName = prompt(
      `Pharmacist Name for Rx ${decision} decision on ${orderId}:`,
      adminEmail
    );
    if (!reviewerName) return;
    const notes = prompt('Verification notes (optional):', '') || '';

    const res = await fetch('/api/admin/orders/verify-rx', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, decision, reviewerName, notes }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? data.order : o)));
      showToast(`Prescription ${decision} for ${orderId}`);
    } else {
      showToast(data.error || 'Rx verification update failed');
    }
  };

  const handleSaveTicket = async (
    ticketId: string,
    status: SupportTicketRecord['status'],
    adminReply: string
  ) => {
    const res = await fetch('/api/admin/tickets', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticketId, status, adminReply }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setTickets((prev) => prev.map((t) => (t.ticketId === ticketId ? data.ticket : t)));
      showToast(`Ticket ${ticketId} saved`);
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: couponCode.trim().toUpperCase(),
        discountType: couponType,
        value: Number(couponVal),
        minOrder: Number(couponMin),
        active: true,
      }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setCoupons((prev) => [data.coupon, ...prev.filter((c) => c.code !== data.coupon.code)]);
      setCouponCode('');
      showToast(`Coupon ${data.coupon.code} created`);
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    const res = await fetch(`/api/admin/coupons?code=${encodeURIComponent(code)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setCoupons((prev) => prev.filter((c) => c.code !== code));
      showToast(`Deleted coupon ${code}`);
    }
  };

  const handleSignOut = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.refresh();
  };

  return (
    <div className="min-h-screen py-8 pb-20">
      <div className="container mx-auto px-4 sm:px-6 max-w-7xl space-y-6">
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#0B2A4A] text-white px-4 py-2.5 rounded-full text-xs font-bold shadow-lg">
            {toast}
          </div>
        )}

        {/* Header */}
        <header className="bg-white border border-sky-100 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold text-sky-700">
              <span>ADMIN CONSOLE</span>
              <span>·</span>
              <span>{adminEmail}</span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] ${
                  persistenceMode === 'ephemeral'
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                <Database className="w-3 h-3" />
                {persistenceMode === 'supabase'
                  ? 'Supabase Connected'
                  : persistenceMode === 'kv'
                  ? 'Redis KV Connected'
                  : 'Worker Memory (Add SUPABASE_URL or KV_REST_API_URL for permanent DB)'}
              </span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
              Store Operations Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyStockSummary}
              className="px-4 py-2.5 rounded-full border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedStock ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              Share Stock Qty (WhatsApp)
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-4 py-2.5 rounded-full border border-sky-200 bg-white hover:bg-sky-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button
              type="button"
              onClick={() => {
                setIsNewModal(true);
                setEditing(emptyDraft());
              }}
              className="px-4 py-2.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Product
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3.5 py-2.5 rounded-full border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Lock
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-sky-100 rounded-2xl p-4 shadow-xs">
            <p className="text-xs font-semibold text-slate-500">Listed Products</p>
            <p className="font-display font-extrabold text-2xl text-slate-900 mt-1">{stats.listedCount}</p>
          </div>
          <div className="bg-white border border-sky-100 rounded-2xl p-4 shadow-xs">
            <p className="text-xs font-semibold text-slate-500">Total Available Qty</p>
            <p className="font-display font-extrabold text-2xl text-sky-700 mt-1">{stats.totalUnits} units</p>
          </div>
          <div className="bg-white border border-sky-100 rounded-2xl p-4 shadow-xs">
            <p className="text-xs font-semibold text-slate-500">Low Stock (≤ 8)</p>
            <p className="font-display font-extrabold text-2xl text-amber-600 mt-1">{stats.lowCount}</p>
          </div>
          <div className="bg-white border border-sky-100 rounded-2xl p-4 shadow-xs">
            <p className="text-xs font-semibold text-slate-500">Out of Stock (0)</p>
            <p className="font-display font-extrabold text-2xl text-rose-600 mt-1">{stats.outCount}</p>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap bg-white border border-sky-100 p-1 rounded-2xl text-xs font-bold gap-1">
            <button
              type="button"
              onClick={() => setTab('inventory')}
              className={`px-4 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer ${
                tab === 'inventory' ? 'bg-sky-600 text-white' : 'text-slate-600'
              }`}
            >
              <Package className="w-3.5 h-3.5" /> Inventory ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`px-4 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer ${
                tab === 'orders' ? 'bg-sky-600 text-white' : 'text-slate-600'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Orders ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('tickets')}
              className={`px-4 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer ${
                tab === 'tickets' ? 'bg-sky-600 text-white' : 'text-slate-600'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" /> Support ({tickets.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('coupons')}
              className={`px-4 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer ${
                tab === 'coupons' ? 'bg-sky-600 text-white' : 'text-slate-600'
              }`}
            >
              <Tag className="w-3.5 h-3.5" /> Promos ({coupons.length})
            </button>
          </div>

          <Link href="/" className="text-xs font-bold text-sky-700 hover:text-amber-600">
            Open Storefront →
          </Link>
        </div>

        {/* TAB 1: INVENTORY */}
        {tab === 'inventory' && (
          <div className="bg-white border border-sky-100 rounded-3xl p-4 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-col md:flex-row gap-3 justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by product name, brand, or composition..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-xs sm:text-sm outline-none focus:border-sky-500"
                />
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-bold">
                {(
                  [
                    ['all', 'All'],
                    ['in', 'In Stock (>8)'],
                    ['low', 'Low (1–8)'],
                    ['out', 'Out of Stock (0)'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStockFilter(key)}
                    className={`px-3.5 py-2 rounded-full border cursor-pointer ${
                      stockFilter === key
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-600 border-sky-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm min-w-[900px]">
                <thead>
                  <tr className="border-b border-sky-100 text-[11px] uppercase font-bold text-slate-500">
                    <th className="pb-3 pr-4">Product &amp; Image</th>
                    <th className="pb-3 pr-4">Price / MRP</th>
                    <th className="pb-3 pr-4">Available Qty</th>
                    <th className="pb-3 pr-4">Quick Stock</th>
                    <th className="pb-3 pr-4">Visibility</th>
                    <th className="pb-3 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100">
                  {filteredProducts.map((p) => {
                    const out = p.stockQty <= 0;
                    const busy = savingId === p.id;
                    return (
                      <tr key={p.id} className="align-middle">
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-14 h-14 rounded-xl border border-sky-100 bg-white overflow-hidden shrink-0 p-1">
                              <Image
                                src={p.image}
                                alt={p.name}
                                fill
                                className="object-contain"
                                sizes="56px"
                              />
                            </div>
                            <div className="min-w-0 max-w-xs">
                              <p className="font-bold text-slate-900 truncate">{p.name}</p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {p.brand} · {p.composition}
                              </p>
                              <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline mt-0.5 cursor-pointer">
                                <Upload className="w-3 h-3" /> Change Photo
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const dataUrl = await compressFileToDataUrl(file);
                                    await patchProduct(p.id, { image: dataUrl });
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 pr-4 font-mono">
                          <span className="font-bold text-slate-900">₹{p.price}</span>
                          <span className="text-slate-400 text-xs block line-through">₹{p.mrp}</span>
                        </td>

                        <td className="py-3.5 pr-4">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy || out}
                              onClick={() => patchProduct(p.id, { stockQty: Math.max(0, p.stockQty - 1) })}
                              className="w-7 h-7 rounded-lg border border-sky-200 bg-white hover:bg-sky-50 font-bold cursor-pointer disabled:opacity-40"
                            >
                              -
                            </button>
                            <span
                              className={`min-w-[3.5rem] text-center font-mono font-bold px-2 py-1 rounded-lg text-xs ${
                                out
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                  : p.stockQty <= 8
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}
                            >
                              {out ? 'OUT (0)' : `${p.stockQty} qty`}
                            </span>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => patchProduct(p.id, { stockQty: p.stockQty + 1 })}
                              className="w-7 h-7 rounded-lg border border-sky-200 bg-white hover:bg-sky-50 font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </td>

                        <td className="py-3.5 pr-4">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => patchProduct(p.id, { stockQty: 0 })}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer"
                            >
                              Out of Stock
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => patchProduct(p.id, { stockQty: p.stockQty + 25 })}
                              className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-bold cursor-pointer"
                            >
                              +25 Units
                            </button>
                          </div>
                        </td>

                        <td className="py-3.5 pr-4">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => patchProduct(p.id, { listed: p.listed === false })}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                              p.listed === false
                                ? 'bg-slate-100 text-slate-600 border-slate-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {p.listed === false ? (
                              <>
                                <EyeOff className="w-3 h-3" /> Hidden
                              </>
                            ) : (
                              <>
                                <Eye className="w-3 h-3" /> Listed
                              </>
                            )}
                          </button>
                        </td>

                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setIsNewModal(false);
                                setEditing({ ...p });
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-sky-200 text-sky-700 hover:bg-sky-50 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                              aria-label="Delete product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: ORDERS */}
        {tab === 'orders' && (
          <div className="bg-white border border-sky-100 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
            {orders.length === 0 ? (
              <div className="py-14 text-center text-sm text-slate-500">
                No customer orders yet.
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.orderId}
                    className="border border-sky-100 bg-sky-50/40 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-slate-900 text-sm">{ord.orderId}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-sky-200 font-bold text-sky-800">
                          {ord.paymentStatus}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-bold border ${
                            ord.rxVerificationStatus === 'APPROVED' ||
                            ord.rxVerificationStatus === 'NOT_REQUIRED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : ord.rxVerificationStatus === 'REJECTED'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          Rx: {ord.rxVerificationStatus}
                        </span>
                        <span className="text-slate-500">{ord.paymentMethod}</span>
                        {ord.couponCode && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">
                            {ord.couponCode} (-₹{ord.discountAmount})
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-slate-800">
                        {ord.customerName} ({ord.mobile}) · {ord.address}, {ord.cityState} – {ord.pincode}
                      </p>
                      <p className="text-slate-600">
                        {ord.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                      </p>
                      {ord.rxVerificationStatus !== 'NOT_REQUIRED' && (
                        <div className="flex flex-wrap items-center gap-2 pt-1.5">
                          {ord.rxNote && (
                            <span className="text-amber-800 font-semibold">Rx Note: {ord.rxNote}</span>
                          )}
                          {ord.rxAttachment && (
                            <button
                              type="button"
                              onClick={() => setRxPreview(ord.rxAttachment || null)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-bold cursor-pointer"
                            >
                              <FileText className="w-3 h-3" /> View Rx Photo
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleVerifyRx(ord.orderId, 'APPROVED')}
                            className="px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                          >
                            Approve Rx
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVerifyRx(ord.orderId, 'REJECTED')}
                            className="px-2.5 py-1 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                          >
                            Reject Rx
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <span className="font-mono font-extrabold text-base text-slate-900">
                        ₹{ord.totalAmount.toLocaleString('en-IN')}
                      </span>
                      <select
                        value={ord.fulfillmentStatus}
                        onChange={(e) =>
                          handleOrderStatusChange(
                            ord.orderId,
                            e.target.value as StoreOrderRecord['fulfillmentStatus']
                          )
                        }
                        className="rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800"
                      >
                        <option value="NEW">NEW</option>
                        <option value="PACKED">PACKED</option>
                        <option value="DISPATCHED">DISPATCHED</option>
                        <option value="DELIVERED">DELIVERED</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SUPPORT TICKETS */}
        {tab === 'tickets' && (
          <div className="bg-white border border-sky-100 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
            {tickets.length === 0 ? (
              <div className="py-14 text-center text-sm text-slate-500">
                No customer care tickets submitted yet.
              </div>
            ) : (
              <div className="space-y-4">
                {tickets.map((t) => {
                  const draftReply = replyDrafts[t.ticketId] ?? t.adminReply ?? '';
                  return (
                    <div
                      key={t.ticketId}
                      className="border border-sky-100 bg-sky-50/40 rounded-2xl p-4 space-y-3 text-xs"
                    >
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-sm text-slate-900">{t.ticketId}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-white border border-sky-200 font-bold text-sky-700">
                            {t.status}
                          </span>
                          {t.orderId && (
                            <span className="font-mono text-amber-800 font-bold">Order: {t.orderId}</span>
                          )}
                        </div>
                        <span className="text-slate-500">{t.name} · {t.phone}</span>
                      </div>
                      <p className="font-bold text-slate-900">{t.subject}</p>
                      <p className="text-slate-700 leading-relaxed">{t.message}</p>

                      <div className="flex flex-col sm:flex-row gap-2 pt-2">
                        <input
                          type="text"
                          value={draftReply}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [t.ticketId]: e.target.value }))
                          }
                          placeholder="Write response visible to customer..."
                          className="flex-1 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs outline-none focus:border-sky-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveTicket(t.ticketId, 'IN_PROGRESS', draftReply)}
                          className="px-3.5 py-2 rounded-xl border border-sky-200 bg-white hover:bg-sky-50 font-bold cursor-pointer"
                        >
                          Save Reply
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveTicket(t.ticketId, 'RESOLVED', draftReply)}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                        >
                          Resolve
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PROMO COUPONS */}
        {tab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddCoupon}
              className="lg:col-span-5 bg-white border border-sky-100 rounded-3xl p-6 shadow-xs space-y-4 text-xs"
            >
              <h2 className="font-display font-bold text-lg text-slate-900">Create Promo Code</h2>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Coupon Code *</label>
                <input
                  type="text"
                  required
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. CARE100"
                  className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-mono uppercase"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Type</label>
                  <select
                    value={couponType}
                    onChange={(e) => setCouponType(e.target.value as 'flat' | 'percent')}
                    className="w-full rounded-xl border border-sky-200 px-2.5 py-2 text-sm bg-white"
                  >
                    <option value="flat">Flat ₹</option>
                    <option value="percent">% Off</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Value</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={couponVal}
                    onChange={(e) => setCouponVal(Number(e.target.value))}
                    className="w-full rounded-xl border border-sky-200 px-2.5 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Min Cart ₹</label>
                  <input
                    type="number"
                    min={0}
                    value={couponMin}
                    onChange={(e) => setCouponMin(Number(e.target.value))}
                    className="w-full rounded-xl border border-sky-200 px-2.5 py-2 text-sm font-mono"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold cursor-pointer"
              >
                Save Promo Code
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-sky-100 rounded-3xl p-6 shadow-xs space-y-3">
              <h2 className="font-display font-bold text-lg text-slate-900">Active Coupons</h2>
              {coupons.length === 0 ? (
                <p className="text-xs text-slate-500">No promo codes created yet.</p>
              ) : (
                coupons.map((c) => (
                  <div
                    key={c.code}
                    className="flex items-center justify-between border border-sky-100 rounded-2xl p-3.5 text-xs"
                  >
                    <div>
                      <span className="font-mono font-extrabold text-sm text-sky-700">{c.code}</span>
                      <span className="ml-3 text-slate-600">
                        {c.discountType === 'flat' ? `₹${c.value} off` : `${c.value}% off`} (Min ₹
                        {c.minOrder})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCoupon(c.code)}
                      className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Rx Image Lightbox */}
        {rxPreview && (
          <div className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-5 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-900">Uploaded Prescription</h3>
                <button
                  type="button"
                  onClick={() => setRxPreview(null)}
                  className="w-8 h-8 rounded-full border border-sky-200 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="relative w-full aspect-[4/3] bg-slate-50 rounded-2xl overflow-hidden">
                <Image src={rxPreview} alt="Customer prescription" fill className="object-contain" />
              </div>
            </div>
          </div>
        )}

        {/* Add / Edit Product Modal */}
        {editing && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div className="bg-white border border-sky-100 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-sky-100 pb-3">
                <h2 className="font-display font-bold text-xl text-slate-900">
                  {isNewModal ? 'Add New Product to Store' : `Edit ${editing.name}`}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="w-8 h-8 rounded-full border border-sky-200 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveModal} className="space-y-4 text-xs">
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={editing.name}
                      onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Brand *</label>
                    <input
                      type="text"
                      required
                      value={editing.brand}
                      onChange={(e) => setEditing({ ...editing, brand: e.target.value })}
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Composition / Salt *</label>
                    <input
                      type="text"
                      required
                      value={editing.composition}
                      onChange={(e) => setEditing({ ...editing, composition: e.target.value })}
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Manufacturer *</label>
                    <input
                      type="text"
                      required
                      value={editing.manufacturer}
                      onChange={(e) => setEditing({ ...editing, manufacturer: e.target.value })}
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={editing.category}
                      onChange={(e) =>
                        setEditing({ ...editing, category: e.target.value as StoreCategory })
                      }
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm bg-white"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Target Diabetes Type</label>
                    <select
                      value={editing.target}
                      onChange={(e) =>
                        setEditing({ ...editing, target: e.target.value as DiabetesTarget })
                      }
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm bg-white"
                    >
                      {TARGETS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Pack Unit Label *</label>
                    <input
                      type="text"
                      required
                      value={editing.unitLabel}
                      onChange={(e) => setEditing({ ...editing, unitLabel: e.target.value })}
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Selling Price (₹) *</label>
                    <input
                      type="number"
                      required
                      value={editing.price}
                      onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">MRP (₹) *</label>
                    <input
                      type="number"
                      required
                      value={editing.mrp}
                      onChange={(e) => setEditing({ ...editing, mrp: Number(e.target.value) })}
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Available Qty *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editing.stockQty}
                      onChange={(e) => setEditing({ ...editing, stockQty: Number(e.target.value) })}
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-12 gap-3.5 items-end">
                  <div className="sm:col-span-8">
                    <label className="block font-bold text-slate-700 mb-1">Product Image URL *</label>
                    <input
                      type="text"
                      required
                      value={editing.image}
                      onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs font-mono"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="w-full py-2 px-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 font-bold text-center inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-sky-100">
                      <Upload className="w-3.5 h-3.5" /> Upload Photo File
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await compressFileToDataUrl(f);
                          setEditing({ ...editing, image: url });
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Short Summary Tagline *</label>
                  <input
                    type="text"
                    required
                    value={editing.tagline}
                    onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">1mg-Style SEO Clinical Description *</label>
                  <textarea
                    rows={3}
                    required
                    value={editing.description}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex flex-wrap gap-5 pt-1">
                  <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.coldChain}
                      onChange={(e) => setEditing({ ...editing, coldChain: e.target.checked })}
                    />
                    Cold-Chain (2°C–8°C)
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.prescriptionRequired}
                      onChange={(e) =>
                        setEditing({ ...editing, prescriptionRequired: e.target.checked })
                      }
                    />
                    Schedule H Prescription Required
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.listed !== false}
                      onChange={(e) => setEditing({ ...editing, listed: e.target.checked })}
                    />
                    Listed Live on Store
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-2 border-t border-sky-100">
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="px-5 py-2.5 rounded-full border border-sky-200 font-bold text-slate-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={Boolean(savingId)}
                    className="px-6 py-2.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold cursor-pointer"
                  >
                    {savingId ? 'Saving...' : 'Save Product & Publish'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
