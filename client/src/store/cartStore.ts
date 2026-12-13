import { create } from 'zustand';
import { ApiError, getProductBySlug } from '../api/products.ts';
import type { CartItem, CartProductInput } from '../types/cart.ts';

const CART_STORAGE_KEY = 'rigforge_cart_v1';

function isValidCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const item = value as Record<string, unknown>;
  return (
    typeof item.productId === 'string' &&
    typeof item.slug === 'string' &&
    typeof item.name === 'string' &&
    typeof item.brand === 'string' &&
    typeof item.price === 'number' &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    typeof item.image === 'string' &&
    typeof item.quantity === 'number' &&
    Number.isFinite(item.quantity) &&
    item.quantity >= 1 &&
    typeof item.stock === 'number' &&
    Number.isFinite(item.stock) &&
    item.stock >= 0
  );
}

function clampQuantity(quantity: number, stock: number): number {
  const whole = Math.floor(quantity);
  if (stock <= 0) {
    return Math.max(1, whole);
  }
  return Math.max(1, Math.min(whole, stock));
}

function loadCartFromStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidCartItem).map((item) => ({
      ...item,
      quantity: clampQuantity(item.quantity, item.stock),
    }));
  } catch {
    return [];
  }
}

function saveCartToStorage(items: CartItem[]): void {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  syncing: boolean;
  syncNotice: string | null;
  toastMessage: string | null;
  toastKey: number;
  addItem: (product: CartProductInput, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  dismissToast: () => void;
  clearSyncNotice: () => void;
  syncWithServer: () => Promise<void>;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: loadCartFromStorage(),
  isOpen: false,
  syncing: false,
  syncNotice: null,
  toastMessage: null,
  toastKey: 0,

  addItem: (product, quantity = 1) => {
    if (product.stock <= 0 || quantity <= 0) {
      return;
    }

    const normalizedAdd = Math.max(1, Math.floor(quantity));
    const currentItems = get().items;
    const existing = currentItems.find((item) => item.productId === product.productId);

    const nextItems = existing
      ? currentItems.map((item) =>
          item.productId === product.productId
            ? {
                ...item,
                name: product.name,
                brand: product.brand,
                price: product.price,
                image: product.image,
                stock: product.stock,
                quantity: clampQuantity(item.quantity + normalizedAdd, product.stock),
              }
            : item,
        )
      : [
          ...currentItems,
          {
            ...product,
            quantity: clampQuantity(normalizedAdd, product.stock),
          },
        ];

    saveCartToStorage(nextItems);
    set((state) => ({
      items: nextItems,
      toastMessage: product.name,
      toastKey: state.toastKey + 1,
    }));
  },

  removeItem: (productId) => {
    const nextItems = get().items.filter((item) => item.productId !== productId);
    saveCartToStorage(nextItems);
    set({ items: nextItems });
  },

  setQuantity: (productId, quantity) => {
    const nextItems = get().items.map((item) => {
      if (item.productId !== productId) {
        return item;
      }
      if (item.stock <= 0) {
        return item;
      }
      return {
        ...item,
        quantity: clampQuantity(quantity, item.stock),
      };
    });

    saveCartToStorage(nextItems);
    set({ items: nextItems });
  },

  clearCart: () => {
    saveCartToStorage([]);
    set({ items: [], syncNotice: null });
  },

  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  dismissToast: () => set({ toastMessage: null }),
  clearSyncNotice: () => set({ syncNotice: null }),

  syncWithServer: async () => {
    const initialItems = get().items;
    if (initialItems.length === 0) {
      return;
    }

    set({ syncing: true, syncNotice: null });

    const uniqueSlugs = Array.from(new Set(initialItems.map((item) => item.slug)));
    const results = await Promise.allSettled(
      uniqueSlugs.map(async (slug) => ({
        slug,
        product: await getProductBySlug(slug),
      })),
    );

    const serverMap = new Map<string, { price: number; stock: number; name: string; image: string; brand: string }>();
    const unavailableSlugs = new Set<string>();

    results.forEach((result, index) => {
      const slug = uniqueSlugs[index];
      if (result.status === 'fulfilled') {
        const { product } = result.value;
        serverMap.set(slug, {
          price: product.price,
          stock: product.stock,
          name: product.name,
          image: product.image,
          brand: product.brand,
        });
      } else if (result.reason instanceof ApiError && result.reason.status === 404) {
        unavailableSlugs.add(slug);
      }
    });

    let updatedAny = false;
    const latestItems = get().items;

    const syncedItems = latestItems.map((item) => {
      if (unavailableSlugs.has(item.slug)) {
        if (item.stock !== 0) {
          updatedAny = true;
        }
        return { ...item, stock: 0 };
      }

      const fresh = serverMap.get(item.slug);
      if (!fresh) {
        return item;
      }

      const nextQty = fresh.stock > 0 ? clampQuantity(item.quantity, fresh.stock) : item.quantity;
      if (
        fresh.price !== item.price ||
        fresh.stock !== item.stock ||
        nextQty !== item.quantity ||
        fresh.name !== item.name ||
        fresh.image !== item.image ||
        fresh.brand !== item.brand
      ) {
        updatedAny = true;
      }

      return {
        ...item,
        name: fresh.name,
        brand: fresh.brand,
        image: fresh.image,
        price: fresh.price,
        stock: fresh.stock,
        quantity: nextQty,
      };
    });

    if (updatedAny) {
      saveCartToStorage(syncedItems);
    }

    set({
      items: syncedItems,
      syncing: false,
      syncNotice: updatedAny ? 'Cart prices and stock were updated from the server.' : null,
    });
  },
}));
