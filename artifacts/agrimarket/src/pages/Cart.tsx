import { useLocation } from "wouter";
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus, ArrowLeft } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

export default function Cart() {
  const { items, count, totalAmount, updateItem, removeItem, loading } = useCart();
  const { user } = useAuth();
  const { t } = useLang();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-xl font-bold text-foreground mb-2">Login to view cart</h2>
          <Button onClick={() => setLocation("/login")} className="mt-4">Login</Button>
        </div>
      </div>
    );
  }

  const onlineTotal = totalAmount * 0.95;
  const shipping = 50;

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-20 h-20 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">Add some fresh vegetables and fruits to get started!</p>
          <Button onClick={() => setLocation("/products")} data-testid="button-continue-shopping">
            <ArrowLeft className="w-4 h-4 mr-2" /> Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => setLocation("/products")} className="text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-foreground font-['Poppins']">
            {t("cart")} <span className="text-lg font-normal text-muted-foreground">({count} items)</span>
          </h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <div key={item.id} className="bg-card rounded-xl border border-card-border p-4 flex gap-4" data-testid={`cart-item-${item.id}`}>
                <img
                  src={item.productImage || ""}
                  alt={item.productName || ""}
                  className="w-20 h-20 object-cover rounded-lg bg-muted"
                  onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/80x80/e8f5e9/2e7d32?text=${encodeURIComponent(item.productName || "")}`; }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-foreground text-sm line-clamp-2" data-testid={`text-cartitem-name-${item.id}`}>{item.productName}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">₹{item.price.toFixed(0)} / {item.unit}</p>
                    </div>
                    <button onClick={() => { removeItem(item.id); toast({ title: "Removed from cart" }); }} className="text-muted-foreground hover:text-destructive transition-colors" data-testid={`button-remove-${item.id}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2 bg-muted rounded-lg p-0.5">
                      <button onClick={() => updateItem(item.id, Math.max(1, item.quantity - 1))} className="w-7 h-7 rounded-md bg-card hover:bg-accent flex items-center justify-center transition-colors" data-testid={`button-decrease-${item.id}`}>
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center font-bold text-sm" data-testid={`text-qty-${item.id}`}>{item.quantity}</span>
                      <button onClick={() => updateItem(item.id, item.quantity + 1)} className="w-7 h-7 rounded-md bg-card hover:bg-accent flex items-center justify-center transition-colors" data-testid={`button-increase-${item.id}`}>
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-bold text-primary" data-testid={`text-subtotal-${item.id}`}>₹{item.subtotal.toFixed(0)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-xl border border-card-border p-5 sticky top-20">
              <h2 className="font-bold text-lg text-foreground mb-4">Order Summary</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-foreground">
                  <span>{t("total")} ({count} items)</span>
                  <span className="font-medium">₹{totalAmount.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-green-600">
                  <span>Online {t("discount")} (5%)</span>
                  <span>-₹{(totalAmount * 0.05).toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>{t("shipping")} (COD)</span>
                  <span>+₹{shipping}</span>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="space-y-2">
                <div className="flex justify-between font-bold text-base">
                  <span>With Online Payment</span>
                  <span className="text-primary">₹{(onlineTotal).toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>With COD</span>
                  <span>₹{(totalAmount + shipping).toFixed(0)}</span>
                </div>
              </div>

              <div className="mt-4 bg-green-50 dark:bg-green-950/20 rounded-lg p-3">
                <p className="text-xs text-green-700 dark:text-green-400 font-medium">💡 Save ₹{(totalAmount * 0.05).toFixed(0)} by paying online!</p>
              </div>

              <Button size="lg" className="w-full mt-4 gap-2" onClick={() => setLocation("/checkout")} data-testid="button-checkout">
                {t("checkout")} <ArrowRight className="w-4 h-4" />
              </Button>

              <Button variant="ghost" size="sm" className="w-full mt-2" onClick={() => setLocation("/products")}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Continue Shopping
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
