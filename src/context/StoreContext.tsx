import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import type { CartItem, MenuAddon, MenuItem, OrderRecord } from '../types';
import { calculateCartSummary, calculateItemUnitPrice, type CartSummary } from '../utils/catalogLogic';

interface StoreContextValue {
  path: string;
  navigate: (to: string) => void;
  cart: CartItem[];
  cartSummary: CartSummary;
  fulfillment: 'pickup' | 'delivery';
  setFulfillment: (f: 'pickup' | 'delivery') => void;
  promoCode: string;
  setPromoCode: (code: string) => void;
  addToCart: (
    item: MenuItem,
    options?: {
      pattyCount?: 'Single' | 'Double' | 'Triple';
      sizeLabel?: string;
      sizeDelta?: number;
      addons?: MenuAddon[];
      quantity?: number;
      notes?: string;
      openDrawer?: boolean;
    }
  ) => void;
  updateCartQty: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  orders: OrderRecord[];
  saveOrder: (order: OrderRecord) => void;
  navDrawerOpen: boolean;
  setNavDrawerOpen: (v: boolean) => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (v: boolean) => void;
  searchModalOpen: boolean;
  setSearchModalOpen: (v: boolean) => void;
  conciergeOpen: boolean;
  setConciergeOpen: (v: boolean) => void;
}

const CART_STORAGE_KEY = 'ember_bun_cart_v1';
const ORDERS_STORAGE_KEY = 'ember_bun_orders_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

function normalizePath(raw: string): string {
  if (!raw) return '/';
  const cleaned = raw.split('?')[0].split('#')[0];
  return cleaned === '' ? '/' : cleaned;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [path, setPath] = useState<string>(() => normalizePath(window.location.pathname));
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [promoCode, setPromoCode] = useState<string>('');
  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage quota
    }
  }, [orders]);

  useEffect(() => {
    const onPop = () => {
      setPath(normalizePath(window.location.pathname));
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string) => {
    const next = normalizePath(to);
    setNavDrawerOpen(false);
    setSearchModalOpen(false);
    if (next !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, '', to);
      setPath(next);
    }
    window.scrollTo(0, 0);
  }, []);

  const addToCart = useCallback(
    (
      item: MenuItem,
      options?: {
        pattyCount?: 'Single' | 'Double' | 'Triple';
        sizeLabel?: string;
        sizeDelta?: number;
        addons?: MenuAddon[];
        quantity?: number;
        notes?: string;
        openDrawer?: boolean;
      }
    ) => {
      const addons = options?.addons ?? [];
      const pattyCount = options?.pattyCount ?? (item.supportsPattyCount ? 'Double' : undefined);
      const sizeLabel = options?.sizeLabel ?? item.sizes?.[0]?.label;
      const unitPrice = calculateItemUnitPrice(item.price, {
        pattyCount,
        sizeDelta: options?.sizeDelta,
        addons,
      });
      const addonKey = addons
        .map((a) => a.id)
        .sort()
        .join(',');
      const cartKey = `${item.id}|${pattyCount ?? ''}|${sizeLabel ?? ''}|${addonKey}|${options?.notes ?? ''}`;
      const qty = options?.quantity ?? 1;

      setCart((prev) => {
        const idx = prev.findIndex((entry) => entry.cartKey === cartKey);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + qty };
          return updated;
        }
        return [
          ...prev,
          {
            cartKey,
            itemId: item.id,
            slug: item.slug,
            name: item.name,
            category: item.category,
            image: item.image,
            basePrice: unitPrice,
            pattyCount,
            sizeLabel,
            addons,
            quantity: qty,
            notes: options?.notes,
          },
        ];
      });

      if (options?.openDrawer !== false) {
        setCartDrawerOpen(true);
      }
    },
    []
  );

  const updateCartQty = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.cartKey === cartKey ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((entry) => entry.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const saveOrder = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const cartSummary = useMemo(
    () => calculateCartSummary(cart, fulfillment, promoCode),
    [cart, fulfillment, promoCode]
  );

  const value: StoreContextValue = {
    path,
    navigate,
    cart,
    cartSummary,
    fulfillment,
    setFulfillment,
    promoCode,
    setPromoCode,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    orders,
    saveOrder,
    navDrawerOpen,
    setNavDrawerOpen,
    cartDrawerOpen,
    setCartDrawerOpen,
    searchModalOpen,
    setSearchModalOpen,
    conciergeOpen,
    setConciergeOpen,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
