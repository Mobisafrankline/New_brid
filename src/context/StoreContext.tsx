import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type {
  BookingType,
  CartItem,
  CategoryInfo,
  DeliveryZone,
  Product,
} from '../types/domain';

interface StoreContextValue {
  products: Product[];
  categories: CategoryInfo[];
  zones: DeliveryZone[];
  slotsByType: Record<BookingType, string[]>;
  loadingCatalog: boolean;
  catalogError: string | null;
  cart: CartItem[];
  addToCart: (product: Product, packSize?: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, packSize: string, quantity: number) => void;
  removeFromCart: (productId: string, packSize: string) => void;
  replaceCart: (items: CartItem[]) => void;
  clearCart: () => void;
  totalCartBags: number;
  cartSubtotalKes: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const CART_STORAGE_KEY = 'newbrid_booking_cart_v1';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [slotsByType, setSlotsByType] = useState<Record<BookingType, string[]>>({
    pickup: [],
    delivery: [],
    'vet-consult': [],
    'bulk-milling': [],
  });
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota failures
    }
  }, [cart]);

  useEffect(() => {
    let active = true;
    api
      .getCatalog()
      .then((data) => {
        if (!active) return;
        setProducts(data.products);
        setCategories(data.categories);
        setZones(data.zones);
        setSlotsByType(data.slots);
        setCatalogError(null);
      })
      .catch((err) => {
        if (!active) return;
        setCatalogError(err instanceof Error ? err.message : 'Unable to load catalog');
      })
      .finally(() => {
        if (active) setLoadingCatalog(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function showToast(msg: string) {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  function addToCart(product: Product, packSize?: string, quantity = 1) {
    const chosenPack =
      product.packOptions.find((o) => o.size === packSize) || product.packOptions[0];
    if (!chosenPack) return;

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.packSize === chosenPack.size
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          quantity: Math.min(500, copy[idx].quantity + quantity),
        };
        return copy;
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          packSize: chosenPack.size,
          quantity: Math.max(1, quantity),
          unitPriceKes: chosenPack.priceKes,
          isBulkEligible: product.isBulkEligible,
        },
      ];
    });
    showToast(`Added ${quantity}x ${product.name} (${chosenPack.size}) to booking order.`);
  }

  function updateCartQuantity(productId: string, packSize: string, quantity: number) {
    if (quantity <= 0) {
      removeFromCart(productId, packSize);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.packSize === packSize
          ? { ...item, quantity: Math.min(500, Math.floor(quantity)) }
          : item
      )
    );
  }

  function removeFromCart(productId: string, packSize: string) {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.packSize === packSize))
    );
  }

  function replaceCart(items: CartItem[]) {
    setCart(items);
  }

  function clearCart() {
    setCart([]);
  }

  const totalCartBags = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotalKes = cart.reduce((sum, item) => sum + item.unitPriceKes * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        zones,
        slotsByType,
        loadingCatalog,
        catalogError,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        replaceCart,
        clearCart,
        totalCartBags,
        cartSubtotalKes,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
