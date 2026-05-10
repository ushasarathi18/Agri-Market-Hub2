import { useState } from "react";
import { useLocation } from "wouter";
import { CreditCard, Banknote, MapPin, Phone, CheckCircle2, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

export default function Checkout() {
  const { user } = useAuth();
  const { items, totalAmount, clearCart } = useCart();
  const { t } = useLang();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("online");
  const [address, setAddress] = useState(user?.address || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState<number | null>(null);

  if (!user) { setLocation("/login"); return null; }
  if (items.length === 0 && !placed) { setLocation("/cart"); return null; }

  const discount = paymentMethod === "online" ? totalAmount * 0.05 : 0;
  const shipping = paymentMethod === "cod" ? 50 : 0;
  const finalAmount = totalAmount - discount + shipping;

  const handlePlaceOrder = async () => {
    if (!address.trim() || !phone.trim()) {
      toast({ title: "Please enter delivery address and phone", variant: "destructive" });
      return;
    }
    setPlacing(true);
    try {
      const order = await api.createOrder({ paymentMethod, address, phone });
      await clearCart();
      setPlaced(order.id);
      toast({ title: t("orderPlaced"), className: "border-green-500" });
    } catch (err) {
      toast({ title: String(err), variant: "destructive" });
    } finally {
      setPlacing(false);
    }
  };

  if (placed) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl border border-card-border p-8 max-w-sm w-full text-center shadow-lg">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-order-success">{t("orderPlaced")}</h2>
          <p className="text-muted-foreground mb-6 text-sm">Order #{placed} has been placed successfully. You'll receive updates on your phone.</p>
          <div className="space-y-3">
            <Button className="w-full" onClick={() => setLocation(`/orders/${placed}`)} data-testid="button-view-order">View Order Details</Button>
            <Button variant="outline" className="w-full" onClick={() => setLocation("/products")}>Continue Shopping</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-foreground font-['Poppins'] mb-6">{t("checkout")}</h1>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left: Form */}
          <div className="lg:col-span-3 space-y-6">
            {/* Delivery details */}
            <div className="bg-card rounded-xl border border-card-border p-5">
              <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" /> Delivery Details
              </h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="address" className="text-sm font-medium">Delivery Address *</Label>
                  <textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={3}
                    placeholder="House No, Street, Area, City, State, PIN"
                    className="w-full mt-1.5 px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors resize-none"
                    data-testid="input-address"
                  />
                </div>
                <div>
                  <Label htmlFor="phone" className="text-sm font-medium flex items-center gap-1">
                    <Phone className="w-3 h-3" /> Phone Number *
                  </Label>
                  <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 XXXXXXXXXX" className="mt-1.5" data-testid="input-phone" />
                </div>
              </div>
            </div>

            {/* Payment method */}
            <div className="bg-card rounded-xl border border-card-border p-5">
              <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" /> Payment Method
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setPaymentMethod("online")}
                  className={`flex flex-col items-center p-4 rounded-xl border-2 transition-all ${paymentMethod === "online" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                  data-testid="button-payment-online"
                >
                  <CreditCard className={`w-8 h-8 mb-2 ${paymentMethod === "online" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="font-semibold text-sm text-foreground">{t("online")}</span>
                  <span className="text-xs text-green-600 font-medium mt-1">5% OFF!</span>
                </button>
                <button
                  onClick={() => setPaymentMethod("cod")}
                  className={`flex flex-col items-center p-4 rounded-xl border-2 transition-all ${paymentMethod === "cod" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                  data-testid="button-payment-cod"
                >
                  <Banknote className={`w-8 h-8 mb-2 ${paymentMethod === "cod" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="font-semibold text-sm text-foreground">{t("cod")}</span>
                  <span className="text-xs text-muted-foreground mt-1">+₹50 fee</span>
                </button>
              </div>

              {paymentMethod === "online" && (
                <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-xl">
                  <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-3">Simulated Online Payment</p>
                  <div className="space-y-2">
                    <Input placeholder="Card number: 4111 1111 1111 1111" className="bg-white dark:bg-background" />
                    <div className="grid grid-cols-2 gap-2">
                      <Input placeholder="MM/YY: 12/26" />
                      <Input placeholder="CVV: 123" />
                    </div>
                    <Input placeholder="Name on card" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">* This is a demo — no real payment processed</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Order summary */}
          <div className="lg:col-span-2">
            <div className="bg-card rounded-xl border border-card-border p-5 sticky top-20">
              <h2 className="font-bold text-lg text-foreground mb-4">Order Summary</h2>

              <div className="space-y-2 max-h-48 overflow-y-auto mb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 text-sm">
                    <img src={item.productImage || ""} alt="" className="w-10 h-10 rounded-lg object-cover bg-muted" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                    <div className="flex-1 min-w-0">
                      <p className="truncate font-medium text-foreground">{item.productName}</p>
                      <p className="text-muted-foreground text-xs">Qty: {item.quantity} × ₹{item.price.toFixed(0)}</p>
                    </div>
                    <span className="font-semibold text-foreground shrink-0">₹{item.subtotal.toFixed(0)}</span>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-foreground">
                  <span>Subtotal</span><span>₹{totalAmount.toFixed(0)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Online Discount (5%)</span><span>-₹{discount.toFixed(0)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span><span>{shipping > 0 ? `+₹${shipping}` : "FREE"}</span>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary" data-testid="text-total">₹{finalAmount.toFixed(0)}</span>
              </div>

              {paymentMethod === "online" && (
                <p className="text-xs text-green-600 text-center mt-1 font-medium">You save ₹{discount.toFixed(0)} with online payment!</p>
              )}

              <Button size="lg" className="w-full mt-4 gap-2 text-base" onClick={handlePlaceOrder} disabled={placing} data-testid="button-place-order">
                {placing ? <><Loader2 className="w-5 h-5 animate-spin" /> Placing Order...</> : <>{t("placeOrder")} — ₹{finalAmount.toFixed(0)}</>}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
