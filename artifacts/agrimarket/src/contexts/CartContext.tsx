import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { api, type CartItem } from "@/lib/api";
import { useAuth } from "./AuthContext";

interface CartContextType {
  items: CartItem[];
  count: number;
  totalAmount: number;
  loading: boolean;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  updateItem: (id: number, quantity: number) => Promise<void>;
  removeItem: (id: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    if (!user) { setItems([]); return; }
    setLoading(true);
    try { setItems(await api.cart()); } catch { setItems([]); } finally { setLoading(false); }
  };

  useEffect(() => { refresh(); }, [user]);

  const addItem = async (productId: number, quantity = 1) => {
    if (!user) return;
    const item = await api.addToCart({ productId, quantity });
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === productId);
      if (idx >= 0) { const next = [...prev]; next[idx] = item; return next; }
      return [...prev, item];
    });
  };

  const updateItem = async (id: number, quantity: number) => {
    const item = await api.updateCartItem(id, quantity);
    setItems((prev) => prev.map((i) => (i.id === id ? item : i)));
  };

  const removeItem = async (id: number) => {
    await api.removeFromCart(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = async () => {
    await api.clearCart();
    setItems([]);
  };

  const count = items.reduce((s, i) => s + i.quantity, 0);
  const totalAmount = items.reduce((s, i) => s + i.subtotal, 0);

  return (
    <CartContext.Provider value={{ items, count, totalAmount, loading, addItem, updateItem, removeItem, clearCart, refresh }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
