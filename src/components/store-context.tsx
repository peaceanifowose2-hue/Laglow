"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Product, StoreData } from "@/lib/types";
type Item = { id: string; quantity: number };
type Context = StoreData & {
  cart: Item[];
  add: (p: Product, quantity?: number) => void;
  setQuantity: (id: string, n: number) => void;
  clear: () => void;
  toast: (s: string) => void;
  ready: boolean;
};
const C = createContext<Context | null>(null);
export function StoreProvider({
  data,
  children,
}: {
  data: StoreData;
  children: ReactNode;
}) {
  const [cart, setCart] = useState<Item[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    try {
      const c = JSON.parse(localStorage.getItem("laglow-cart") || "[]");
      if (Array.isArray(c))
        setCart(
          c
            .filter(
              (x) =>
                typeof x.id === "string" &&
                Number.isInteger(x.quantity) &&
                x.quantity > 0,
            )
            .slice(0, 30),
        );
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem("laglow-cart", JSON.stringify(cart));
  }, [cart, ready]);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => setNotice(""), 4500);
      return () => clearTimeout(t);
    }
  }, [notice]);
  const toast = (s: string) => setNotice(s);
  const add = (p: Product, n = 1) => {
    if (!p.published || !p.details_verified || !p.price || p.stock < 1) {
      toast("This product is not available to order yet.");
      return;
    }
    setCart((prev) => {
      const current = prev.find((x) => x.id === p.id)?.quantity || 0;
      const quantity = Math.min(current + n, p.stock, 99);
      return current
        ? prev.map((x) => (x.id === p.id ? { ...x, quantity } : x))
        : [...prev, { id: p.id, quantity }];
    });
    toast(`${p.name} added to your bag`);
  };
  return (
    <C.Provider
      value={{
        ...data,
        cart,
        ready,
        add,
        setQuantity: (id, n) =>
          setCart((c) =>
            n <= 0
              ? c.filter((x) => x.id !== id)
              : c.map((x) =>
                  x.id === id
                    ? {
                        ...x,
                        quantity: Math.min(
                          n,
                          data.products.find((p) => p.id === id)?.stock || n,
                          99,
                        ),
                      }
                    : x,
                ),
          ),
        clear: () => setCart([]),
        toast,
      }}
    >
      {children}
      {notice && (
        <div role="status" className="toast">
          {notice}
          <button
            aria-label="Dismiss notification"
            onClick={() => setNotice("")}
          >
            ×
          </button>
        </div>
      )}
    </C.Provider>
  );
}
export function useStore() {
  const c = useContext(C);
  if (!c) throw new Error("Missing store context");
  return c;
}
export async function api(path: string, body?: unknown, method = "POST") {
  const response = await fetch(path, {
    method,
    headers:
      body instanceof FormData
        ? undefined
        : { "Content-Type": "application/json" },
    body:
      method === "GET"
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Please try again.");
  return data;
}
