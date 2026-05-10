import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Users, Package, ShoppingCart, TrendingUp, CheckCircle2, XCircle, Loader2, BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { api, type DashboardStats, type User, type Order, type Product } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

type Tab = "overview" | "users" | "products" | "orders";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { t } = useLang();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  if (!user || user.role !== "admin") { setLocation("/login"); return null; }

  useEffect(() => {
    Promise.all([api.dashboardStats(), api.users(), api.products(), api.orders()])
      .then(([s, u, p, o]) => { setStats(s); setUsers(u); setProducts(p); setOrders(o.reverse()); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleApproveUser = async (userId: number, approve: boolean) => {
    await api.updateUser(userId, { isApproved: approve });
    setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, isApproved: approve } : u));
    toast({ title: approve ? "User approved" : "User suspended" });
  };

  const handleUpdateOrderStatus = async (orderId: number, status: string) => {
    await api.updateOrderStatus(orderId, { orderStatus: status });
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, orderStatus: status as Order["orderStatus"] } : o));
    toast({ title: `Order #${orderId} status updated to ${status}` });
  };

  const filteredUsers = users.filter((u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));
  const filteredProducts = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  const filteredOrders = orders.filter((o) => String(o.id).includes(search) || (o.userName || "").toLowerCase().includes(search.toLowerCase()));

  const pieData = stats ? [
    { name: "In Stock", value: stats.inStockProducts, color: "#16a34a" },
    { name: "Out of Stock", value: stats.outOfStockProducts, color: "#dc2626" },
    { name: "Limited", value: Math.max(0, stats.totalProducts - stats.inStockProducts - stats.outOfStockProducts), color: "#f97316" },
  ] : [];

  const orderStatusData = ["placed", "confirmed", "shipped", "delivered", "cancelled"].map((s) => ({
    status: s, count: orders.filter((o) => o.orderStatus === s).length,
  }));

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground font-['Poppins']">{t("adminDashboard")}</h1>
          <p className="text-muted-foreground text-sm">Welcome, {user.name}</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-muted/60 p-1 rounded-xl mb-6 overflow-x-auto">
          {(["overview", "users", "products", "orders"] as Tab[]).map((tb) => (
            <button key={tb} onClick={() => setTab(tb)}
              className={`flex-1 min-w-max px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${tab === tb ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              data-testid={`button-tab-${tb}`}>
              {tb}
            </button>
          ))}
        </div>

        {tab === "overview" && stats && (
          <div className="space-y-6">
            {/* Stats grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Total Users", value: stats.totalUsers, icon: <Users className="w-5 h-5 text-blue-500" />, color: "bg-blue-50 dark:bg-blue-950/20" },
                { label: "Total Products", value: stats.totalProducts, icon: <Package className="w-5 h-5 text-green-500" />, color: "bg-green-50 dark:bg-green-950/20" },
                { label: "Total Orders", value: stats.totalOrders, icon: <ShoppingCart className="w-5 h-5 text-orange-500" />, color: "bg-orange-50 dark:bg-orange-950/20" },
                { label: "Total Revenue", value: `₹${stats.totalRevenue.toFixed(0)}`, icon: <TrendingUp className="w-5 h-5 text-purple-500" />, color: "bg-purple-50 dark:bg-purple-950/20" },
                { label: "Today's Orders", value: stats.todayOrders, icon: <ShoppingCart className="w-5 h-5 text-primary" />, color: "bg-primary/5" },
                { label: "Pending Orders", value: stats.pendingOrders, icon: <Loader2 className="w-5 h-5 text-yellow-500" />, color: "bg-yellow-50 dark:bg-yellow-950/20" },
                { label: "In Stock", value: stats.inStockProducts, icon: <CheckCircle2 className="w-5 h-5 text-green-600" />, color: "bg-green-50 dark:bg-green-950/20" },
                { label: "Out of Stock", value: stats.outOfStockProducts, icon: <XCircle className="w-5 h-5 text-red-500" />, color: "bg-red-50 dark:bg-red-950/20" },
              ].map((s, i) => (
                <div key={i} className={`rounded-xl border border-card-border p-4 ${s.color}`}>
                  <div className="flex items-center gap-2 mb-2">{s.icon}<span className="text-xs text-muted-foreground">{s.label}</span></div>
                  <p className="text-2xl font-bold text-foreground">{s.value}</p>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-card rounded-xl border border-card-border p-5">
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" />Orders by Status</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={orderStatusData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="status" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={4} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-card rounded-xl border border-card-border p-5">
                <h3 className="font-semibold text-foreground mb-4">Stock Distribution</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {tab === "users" && (
          <div>
            <Input placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} className="mb-4 max-w-xs" data-testid="input-user-search" />
            <div className="bg-card rounded-xl border border-card-border overflow-hidden">
              <div className="divide-y divide-border">
                {filteredUsers.map((u) => (
                  <div key={u.id} className="flex items-center gap-4 p-4 hover:bg-accent/30" data-testid={`user-row-${u.id}`}>
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-sm shrink-0">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">{u.name}</p>
                      <p className="text-sm text-muted-foreground truncate">{u.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs capitalize">{u.role}</Badge>
                        <Badge className={`text-xs ${u.isApproved ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400" : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"}`}>
                          {u.isApproved ? "Active" : "Suspended"}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {u.id !== user.id && (
                        <Button size="sm" variant={u.isApproved ? "destructive" : "default"} onClick={() => handleApproveUser(u.id, !u.isApproved)} data-testid={`button-toggle-user-${u.id}`}>
                          {u.isApproved ? "Suspend" : "Approve"}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "products" && (
          <div>
            <Input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} className="mb-4 max-w-xs" />
            <div className="bg-card rounded-xl border border-card-border overflow-hidden">
              <div className="divide-y divide-border">
                {filteredProducts.map((p) => (
                  <div key={p.id} className="flex items-center gap-4 p-4 hover:bg-accent/30" data-testid={`admin-product-${p.id}`}>
                    <img src={p.imageUrl} alt={p.name} className="w-14 h-14 rounded-xl object-cover bg-muted" onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/56x56/e8f5e9/2e7d32?text=${p.name[0]}`; }} />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">{p.name}</p>
                      <p className="text-sm text-muted-foreground">{p.categoryName} • Seller: {p.sellerName || "Admin"}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-primary">₹{Number(p.currentPrice).toFixed(0)}/{p.unit}</p>
                      <p className="text-xs text-muted-foreground">Stock: {p.stock}</p>
                      <Badge className={`text-xs mt-1 ${p.stockStatus === "in_stock" ? "bg-green-100 dark:bg-green-900/30 text-green-700" : p.stockStatus === "limited" ? "bg-orange-100 dark:bg-orange-900/30 text-orange-700" : "bg-red-100 dark:bg-red-900/30 text-red-700"}`}>
                        {p.stockStatus.replace("_", " ")}
                      </Badge>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => setLocation(`/products/${p.id}`)}>View</Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div>
            <Input placeholder="Search by order ID or customer..." value={search} onChange={(e) => setSearch(e.target.value)} className="mb-4 max-w-xs" />
            <div className="bg-card rounded-xl border border-card-border overflow-hidden">
              <div className="divide-y divide-border">
                {filteredOrders.map((o) => (
                  <div key={o.id} className="flex items-center gap-4 p-4 hover:bg-accent/30 flex-wrap" data-testid={`admin-order-${o.id}`}>
                    <div className="flex-1 min-w-48">
                      <p className="font-semibold text-foreground">Order #{o.id}</p>
                      <p className="text-sm text-muted-foreground">{o.userName} • {new Date(o.createdAt).toLocaleDateString("en-IN")}</p>
                      <p className="text-xs text-muted-foreground truncate">{o.address}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-bold text-primary">₹{o.finalAmount.toFixed(0)}</p>
                      <p className="text-xs text-muted-foreground capitalize">{o.paymentMethod}</p>
                    </div>
                    <div className="shrink-0">
                      <select value={o.orderStatus} onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                        className="h-8 px-2 rounded-lg bg-background border border-input text-xs focus:outline-none focus:ring-1 focus:ring-primary" data-testid={`select-orderstatus-${o.id}`}>
                        {["placed", "confirmed", "shipped", "delivered", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => setLocation(`/orders/${o.id}`)}>View</Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
