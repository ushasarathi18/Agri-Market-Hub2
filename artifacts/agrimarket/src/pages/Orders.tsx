import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Package, ChevronRight, Clock, CheckCircle2, Truck, XCircle, ShoppingBag } from "lucide-react";
import { api, type Order } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const STATUS_CONFIG = {
  placed: { label: "Order Placed", icon: <Clock className="w-4 h-4" />, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  confirmed: { label: "Confirmed", icon: <CheckCircle2 className="w-4 h-4" />, color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  shipped: { label: "Shipped", icon: <Truck className="w-4 h-4" />, color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
  delivered: { label: "Delivered", icon: <CheckCircle2 className="w-4 h-4" />, color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  cancelled: { label: "Cancelled", icon: <XCircle className="w-4 h-4" />, color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};

export default function Orders() {
  const { user } = useAuth();
  const { t } = useLang();
  const [, setLocation] = useLocation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api.orders().then((o) => setOrders(o.reverse())).catch(() => setOrders([])).finally(() => setLoading(false));
  }, [user]);

  if (!user) return <div className="min-h-screen flex items-center justify-center"><Button onClick={() => setLocation("/login")}>Login to view orders</Button></div>;

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;

  if (orders.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-20 h-20 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">No orders yet</h2>
          <p className="text-muted-foreground mb-6">Start shopping to see your orders here</p>
          <Button onClick={() => setLocation("/products")}>Start Shopping</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-foreground font-['Poppins'] mb-6">
          {user.role === "admin" ? "All Orders" : t("orders")}
        </h1>

        <div className="space-y-4">
          {orders.map((order) => {
            const status = STATUS_CONFIG[order.orderStatus] || STATUS_CONFIG.placed;
            return (
              <div
                key={order.id}
                onClick={() => setLocation(`/orders/${order.id}`)}
                className="bg-card rounded-xl border border-card-border p-5 hover:shadow-md transition-all cursor-pointer hover:border-primary/50 group"
                data-testid={`order-card-${order.id}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <span className="font-bold text-foreground">Order #{order.id}</span>
                      <span className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${status.color}`}>
                        {status.icon} {status.label}
                      </span>
                      <Badge variant="outline" className="text-xs capitalize">
                        {order.paymentMethod === "cod" ? "💵 COD" : "💳 Online"}
                      </Badge>
                    </div>
                    {order.userName && <p className="text-sm text-muted-foreground mb-1">Customer: {order.userName}</p>}
                    <p className="text-sm text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 truncate">{order.address}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xl font-bold text-primary" data-testid={`text-order-amount-${order.id}`}>₹{order.finalAmount.toFixed(0)}</p>
                    {order.discount > 0 && <p className="text-xs text-green-600">Saved ₹{order.discount.toFixed(0)}</p>}
                    <p className={`text-xs mt-1 font-medium ${order.paymentStatus === "paid" ? "text-green-600" : order.paymentStatus === "failed" ? "text-red-500" : "text-orange-500"}`}>
                      {order.paymentStatus === "paid" ? "✓ Paid" : order.paymentStatus === "failed" ? "✗ Failed" : "⏳ Pending"}
                    </p>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors ml-auto mt-2" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
