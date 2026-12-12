'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { StoreProduct } from '@/lib/store-catalog';

export interface CartItem {
  product: StoreProduct;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: StoreProduct, qty?: number, openDrawer?: boolean) => void;
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  stockNotice: string;
  clearStockNotice: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  compareProducts: StoreProduct[];
  toggleCompare: (product: StoreProduct) => void;
  clearCompare: () => void;
  quickViewProduct: StoreProduct | null;
  openQuickView: (product: StoreProduct) => void;
  closeQuickView: () => void;
}

const CartContext = createContext<CartContextValue>({
  items: [],
  isOpen: false,
  openCart: () => {},
  closeCart: () => {},
  addItem: () => {},
  updateQty: () => {},
  removeItem: () => {},
  clearCart: () => {},
  totalItems: 0,
  subtotal: 0,
  stockNotice: '',
  clearStockNotice: () => {},
  wishlistIds: [],
  toggleWishlist: () => {},
  compareProducts: [],
  toggleCompare: () => {},
  clearCompare: () => {},
  quickViewProduct: null,
  openQuickView: () => {},
  closeQuickView: () => {},
});

export function useCart() {
  return useContext(CartContext);
}

const CART_KEY = 'insulin-inside-cart-v1';
const WISHLIST_KEY = 'insulin-inside-wishlist-v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [compareProducts, setCompareProducts] = useState<StoreProduct[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [stockNotice, setStockNotice] = useState('');

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setItems(parsed);
      }
      const savedWish = localStorage.getItem(WISHLIST_KEY);
      if (savedWish) {
        const parsed = JSON.parse(savedWish);
        if (Array.isArray(parsed)) setWishlistIds(parsed);
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore quota
    }
  }, [wishlistIds]);

  const addItem = (product: StoreProduct, qty = 1, openDrawer = true) => {
    const maxAllowed = Math.max(0, product.stockQty ?? 0);
    if (maxAllowed === 0) {
      setStockNotice(`${product.name} is currently out of stock.`);
      return;
    }

    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      const currentQty = existing?.quantity ?? 0;
      const desired = Math.max(1, currentQty + Math.max(1, qty));
      const clamped = Math.min(desired, maxAllowed);

      if (desired > maxAllowed) {
        setStockNotice(
          `Only ${maxAllowed} unit(s) available for ${product.name}; cart set to ${clamped}.`
        );
      } else {
        setStockNotice('');
      }

      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, product, quantity: clamped } : i
        );
      }
      return [...prev, { product, quantity: clamped }];
    });

    if (openDrawer) setIsOpen(true);
  };

  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.product.id !== productId) return i;
        const maxAllowed = Math.max(1, i.product.stockQty ?? 50);
        const clamped = Math.min(qty, maxAllowed);
        if (qty > maxAllowed) {
          setStockNotice(`Maximum ${maxAllowed} unit(s) available for ${i.product.name}.`);
        } else {
          setStockNotice('');
        }
        return { ...i, quantity: clamped };
      })
    );
  };

  const removeItem = (productId: string) => {
    setStockNotice('');
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => {
    setStockNotice('');
    setItems([]);
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const toggleCompare = (product: StoreProduct) => {
    setCompareProducts((prev) => {
      if (prev.some((p) => p.id === product.id)) {
        return prev.filter((p) => p.id !== product.id);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), product];
      }
      return [...prev, product];
    });
  };

  const clearCompare = () => setCompareProducts([]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQty,
        removeItem,
        clearCart,
        totalItems,
        subtotal,
        stockNotice,
        clearStockNotice: () => setStockNotice(''),
        wishlistIds,
        toggleWishlist,
        compareProducts,
        toggleCompare,
        clearCompare,
        quickViewProduct,
        openQuickView: (p) => setQuickViewProduct(p),
        closeQuickView: () => setQuickViewProduct(null),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
