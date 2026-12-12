'use client';

import { CartProvider } from '@/context/CartContext';
import { CartDrawer } from '@/components/cart-drawer';
import { QuickViewModal } from '@/components/quick-view-modal';
import { CompareBar } from '@/components/compare-drawer';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      {children}
      <CartDrawer />
      <QuickViewModal />
      <CompareBar />
    </CartProvider>
  );
}
