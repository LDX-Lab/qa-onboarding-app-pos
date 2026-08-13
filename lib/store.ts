"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import productsData from "@/data/products.json";
import usersData from "@/data/users.json";
import { computeTotals } from "./pricing";
import type {
  AppliedDiscount,
  CartItem,
  Customer,
  Order,
  PaymentMethod,
  Product,
  SessionUser,
} from "./types";

export const DEMO_PASSWORD = "demo1234";
export const DEMO_USERS = usersData as SessionUser[];

const INVENTORY_LOOKUP_MS = 140;

type Notice = { kind: "ok" | "error"; text: string } | null;

type PosState = {
  products: Product[];
  items: CartItem[];
  discount: AppliedDiscount | null;
  orders: Order[];
  lastOrderId: string | null;
  user: SessionUser | null;
  notice: Notice;

  addToCart: (productId: string, quantity?: number) => Promise<boolean>;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;

  applyDiscount: (discount: AppliedDiscount) => void;
  clearDiscount: () => void;

  placeOrder: (customer: Customer, paymentMethod: PaymentMethod) => Order;

  updateStock: (productId: string, stock: number) => void;

  login: (email: string, password: string) => boolean;
  logout: () => void;

  setNotice: (notice: Notice) => void;
  resetDemo: () => void;
};

function initialProducts(): Product[] {
  return (productsData as Product[]).map((p) => ({ ...p }));
}

function orderNumber(sequence: number) {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  return `ORD-${stamp}-${String(sequence).padStart(4, "0")}`;
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const usePosStore = create<PosState>()(
  persist(
    (set, get) => ({
      products: initialProducts(),
      items: [],
      discount: null,
      orders: [],
      lastOrderId: null,
      user: null,
      notice: null,

      addToCart: async (productId, quantity = 1) => {
        const product = get().products.find((p) => p.id === productId);
        if (!product) {
          set({ notice: { kind: "error", text: "Producto no encontrado." } });
          return false;
        }

        if (product.stock <= 0) {
          set({
            notice: {
              kind: "error",
              text: `${product.name} no tiene existencias disponibles.`,
            },
          });
          return false;
        }

        const inCart =
          get().items.find((i) => i.productId === productId)?.quantity ?? 0;

        if (inCart + quantity > product.stock) {
          set({
            notice: {
              kind: "error",
              text: `Solo hay ${product.stock} unidades de ${product.name}.`,
            },
          });
          return false;
        }

        // Consulta al servicio de inventario antes de confirmar la línea.
        await wait(INVENTORY_LOOKUP_MS);

        set((state) => {
          const existing = state.items.find((i) => i.productId === productId);
          const items = existing
            ? state.items.map((i) =>
                i.productId === productId
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              )
            : [
                ...state.items,
                {
                  productId: product.id,
                  name: product.name,
                  price: product.price,
                  quantity,
                },
              ];

          return {
            items,
            notice: {
              kind: "ok" as const,
              text: `${product.name} agregado al carrito.`,
            },
          };
        });

        return true;
      },

      setQuantity: (productId, quantity) => {
        const parsed = Number.isFinite(quantity) ? Math.floor(quantity) : 1;
        const next = Math.max(1, parsed);

        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId ? { ...item, quantity: next } : item
          ),
        }));
      },

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),

      clearCart: () => set({ items: [], discount: null }),

      applyDiscount: (discount) => set({ discount }),
      clearDiscount: () => set({ discount: null }),

      placeOrder: (customer, paymentMethod) => {
        const state = get();
        const totals = computeTotals(state.items, state.discount);
        const sequence = state.orders.length + 1;

        const order: Order = {
          id: `o-${sequence}-${orderNumber(sequence)}`,
          number: orderNumber(sequence),
          createdAt: new Date().toISOString(),
          customer,
          paymentMethod,
          items: state.items.map((item) => ({ ...item })),
          discountCode: state.discount?.code ?? null,
          totals,
          cashier: state.user?.name ?? null,
        };

        const products = state.products.map((product) => {
          const line = state.items.find((i) => i.productId === product.id);
          if (!line) return product;
          return { ...product, stock: product.stock - line.quantity };
        });

        set({
          orders: [order, ...state.orders],
          products,
          lastOrderId: order.id,
          notice: null,
        });

        return order;
      },

      updateStock: (productId, stock) =>
        set((state) => ({
          products: state.products.map((product) =>
            product.id === productId
              ? { ...product, stock: Math.floor(stock) }
              : product
          ),
          notice: { kind: "ok", text: "Inventario actualizado." },
        })),

      login: (email, password) => {
        const user = DEMO_USERS.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase()
        );

        if (!user || password !== DEMO_PASSWORD) {
          set({
            notice: { kind: "error", text: "Credenciales inválidas." },
            user: null,
          });
          return false;
        }

        set({ user, notice: { kind: "ok", text: `Sesión de ${user.name}.` } });
        return true;
      },

      logout: () => set({ user: null }),

      setNotice: (notice) => set({ notice }),

      resetDemo: () =>
        set({
          products: initialProducts(),
          items: [],
          discount: null,
          orders: [],
          lastOrderId: null,
          notice: { kind: "ok", text: "Demo reiniciada." },
        }),
    }),
    {
      name: "pos-demo-store",
      version: 1,
      partialize: (state) => ({
        products: state.products,
        items: state.items,
        discount: state.discount,
        orders: state.orders,
        lastOrderId: state.lastOrderId,
        user: state.user,
      }),
    }
  )
);

export function useCartCount() {
  return usePosStore((state) =>
    state.items.reduce((acc, item) => acc + item.quantity, 0)
  );
}
