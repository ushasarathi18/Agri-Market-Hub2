const BASE = "/api";

export function getToken(): string | null {
  return localStorage.getItem("agrimarket_token");
}

export function setToken(token: string): void {
  localStorage.setItem("agrimarket_token", token);
}

export function removeToken(): void {
  localStorage.removeItem("agrimarket_token");
}

function headers(extra?: Record<string, string>): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json", ...extra };
  const token = getToken();
  if (token) h["Authorization"] = `Bearer ${token}`;
  return h;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: headers(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  // Auth
  login: (data: { email: string; password: string; role: string }) =>
    request<{ token: string; user: User }>("POST", "/auth/login", data),
  register: (data: { name: string; email: string; password: string; phone?: string; role: string; address?: string }) =>
    request<{ token: string; user: User }>("POST", "/auth/register", data),
  me: () => request<User>("GET", "/auth/me"),

  // Categories
  categories: () => request<Category[]>("GET", "/categories"),

  // Products
  products: (params?: { category?: string; inStock?: boolean; search?: string; sellerId?: number }) => {
    const q = new URLSearchParams();
    if (params?.category) q.set("category", params.category);
    if (params?.inStock) q.set("inStock", "true");
    if (params?.search) q.set("search", params.search);
    if (params?.sellerId) q.set("sellerId", String(params.sellerId));
    return request<Product[]>("GET", `/products?${q}`);
  },
  product: (id: number) => request<Product>("GET", `/products/${id}`),
  priceHistory: (id: number) => request<PricePoint[]>("GET", `/products/${id}/price-history`),
  createProduct: (data: Partial<Product>) => request<Product>("POST", "/products", data),
  updateProduct: (id: number, data: Partial<Product>) => request<Product>("PATCH", `/products/${id}`, data),
  deleteProduct: (id: number) => request<void>("DELETE", `/products/${id}`),

  // Cart
  cart: () => request<CartItem[]>("GET", "/cart"),
  addToCart: (data: { productId: number; quantity: number }) => request<CartItem>("POST", "/cart", data),
  updateCartItem: (id: number, quantity: number) => request<CartItem>("PATCH", `/cart/${id}`, { quantity }),
  removeFromCart: (id: number) => request<void>("DELETE", `/cart/${id}`),
  clearCart: () => request<void>("DELETE", "/cart"),

  // Orders
  orders: () => request<Order[]>("GET", "/orders"),
  order: (id: number) => request<OrderDetail>("GET", `/orders/${id}`),
  createOrder: (data: { paymentMethod: string; address: string; phone: string; location: string }) => request<Order>("POST", "/orders", data),
  updateOrderStatus: (id: number, data: { orderStatus?: string; paymentStatus?: string }) =>
    request<Order>("PATCH", `/orders/${id}/status`, data),

  // Schemes
  schemes: () => request<Scheme[]>("GET", "/schemes"),
  scheme: (id: number) => request<Scheme>("GET", `/schemes/${id}`),

  // Users
  users: () => request<User[]>("GET", "/users"),
  updateUser: (id: number, data: Partial<User>) => request<User>("PATCH", `/users/${id}`, data),

  // Stats
  dashboardStats: () => request<DashboardStats>("GET", "/stats/dashboard"),
  seasonalPrices: () => request<SeasonalPrice[]>("GET", "/stats/seasonal-prices"),

  // AI Chat
  conversations: () => request<Conversation[]>("GET", "/openai/conversations"),
  createConversation: (title?: string) => request<Conversation>("POST", "/openai/conversations", { title }),
  conversation: (id: number) => request<ConversationDetail>("GET", `/openai/conversations/${id}`),
  deleteConversation: (id: number) => request<void>("DELETE", `/openai/conversations/${id}`),

  // Disease Detection
  detectDisease: (imageBase64: string, language?: string) =>
    request<DiseaseResult>("POST", "/openai/detect-disease", { imageBase64, language }),
};

export async function streamChat(
  conversationId: number,
  content: string,
  language: string,
  onChunk: (text: string) => void,
  onDone: () => void,
  onError: (err: string) => void
): Promise<void> {
  const token = getToken();
  const res = await fetch(`${BASE}/openai/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ content, language }),
  });

  if (!res.ok) {
    onError("Failed to send message");
    return;
  }

  const reader = res.body?.getReader();
  const decoder = new TextDecoder();
  if (!reader) { onError("No stream"); return; }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const text = decoder.decode(value);
    const lines = text.split("\n");
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        try {
          const data = JSON.parse(line.slice(6));
          if (data.content) onChunk(data.content);
          if (data.done) onDone();
          if (data.error) onError(data.error);
        } catch {}
      }
    }
  }
}

// Types
export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: "user" | "seller" | "admin";
  address: string | null;
  isApproved: boolean;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description: string | null;
}

export interface Product {
  id: number;
  name: string;
  nameHi: string | null;
  nameKn: string | null;
  nameTe: string | null;
  nameMl: string | null;
  nameTa: string | null;
  description: string | null;
  categoryId: number;
  categoryName: string | null;
  imageUrl: string;
  currentPrice: number;
  unit: string;
  stock: number;
  stockStatus: "in_stock" | "limited" | "out_of_stock";
  sellerId: number | null;
  sellerName: string | null;
  season: string;
  isActive: boolean;
  createdAt: string;
}

export interface PricePoint {
  date: string;
  price: number;
  type: string;
}

export interface CartItem {
  id: number;
  productId: number;
  productName: string | null;
  productImage: string | null;
  price: number;
  quantity: number;
  unit: string | null;
  subtotal: number;
}

export interface Order {
  id: number;
  userId: number;
  userName: string | null;
  totalAmount: number;
  discount: number;
  shippingFee: number;
  finalAmount: number;
  paymentMethod: "cod" | "online";
  paymentStatus: "pending" | "paid" | "failed";
  orderStatus: "placed" | "confirmed" | "shipped" | "delivered" | "cancelled";
  address: string;
  phone: string;
  createdAt: string;
}

export interface OrderItem {
  id: number;
  productId: number | null;
  productName: string | null;
  productImage: string | null;
  quantity: number;
  price: number;
  subtotal: number;
  unit: string | null;
}

export interface OrderDetail extends Order {
  items: OrderItem[];
}

export interface Scheme {
  id: number;
  name: string;
  nameHi: string | null;
  nameKn: string | null;
  description: string;
  descriptionHi: string | null;
  eligibility: string;
  benefits: string;
  helplineNumber: string;
  website: string | null;
  applyLink: string | null;
  documentRequired: string;
  ministry: string;
  launchYear: number | null;
  imageUrl: string | null;
  isActive: boolean;
}

export interface DashboardStats {
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  inStockProducts: number;
  outOfStockProducts: number;
  pendingOrders: number;
  todayOrders: number;
}

export interface SeasonalPrice {
  productId: number;
  productName: string;
  category: string;
  currentPrice: number;
  season: string;
  trend: string;
  changePercent: number;
}

export interface Conversation {
  id: number;
  title: string;
  createdAt: string;
}

export interface Message {
  id: number;
  conversationId: number;
  role: string;
  content: string;
  createdAt: string;
}

export interface ConversationDetail extends Conversation {
  messages: Message[];
}

export interface DiseaseResult {
  detected: string;
  isHealthy: boolean;
  healthPercent: number;
  condition: string;
  severity: string;
  solution: string;
  additionalTips: string;
}
