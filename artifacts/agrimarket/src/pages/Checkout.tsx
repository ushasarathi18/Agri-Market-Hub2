import { useState } from "react";
import { useLocation } from "wouter";
import { CreditCard, Banknote, MapPin, Phone, CheckCircle2, Loader2, Truck, ChevronDown } from "lucide-react";
import { api } from "@/lib/api";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

const INDIA_STATES = [
  { state: "Andhra Pradesh", zone: "A", cities: ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Tirupati", "Kurnool"] },
  { state: "Arunachal Pradesh", zone: "E", cities: ["Itanagar", "Naharlagun", "Pasighat", "Tawang"] },
  { state: "Assam", zone: "E", cities: ["Guwahati", "Dibrugarh", "Jorhat", "Silchar", "Tezpur"] },
  { state: "Bihar", zone: "D", cities: ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Darbhanga"] },
  { state: "Chhattisgarh", zone: "F", cities: ["Raipur", "Bhilai", "Bilaspur", "Korba", "Durg"] },
  { state: "Delhi", zone: "C", cities: ["New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi", "Dwarka"] },
  { state: "Goa", zone: "B", cities: ["Panaji", "Margao", "Vasco da Gama", "Ponda"] },
  { state: "Gujarat", zone: "B", cities: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar"] },
  { state: "Haryana", zone: "C", cities: ["Gurugram", "Faridabad", "Ambala", "Hisar", "Rohtak", "Panipat"] },
  { state: "Himachal Pradesh", zone: "C", cities: ["Shimla", "Dharamsala", "Manali", "Kullu", "Solan"] },
  { state: "Jammu & Kashmir", zone: "J", cities: ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Sopore"] },
  { state: "Jharkhand", zone: "D", cities: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Hazaribagh"] },
  { state: "Karnataka", zone: "A", cities: ["Bengaluru", "Mysuru", "Hubli", "Mangaluru", "Belagavi", "Kalaburagi"] },
  { state: "Kerala", zone: "A", cities: ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Palakkad"] },
  { state: "Ladakh", zone: "J", cities: ["Leh", "Kargil", "Zanskar"] },
  { state: "Madhya Pradesh", zone: "F", cities: ["Bhopal", "Indore", "Gwalior", "Jabalpur", "Ujjain"] },
  { state: "Maharashtra", zone: "B", cities: ["Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad", "Solapur", "Kolhapur"] },
  { state: "Manipur", zone: "E", cities: ["Imphal", "Thoubal", "Churachandpur", "Bishnupur"] },
  { state: "Meghalaya", zone: "E", cities: ["Shillong", "Tura", "Jowai"] },
  { state: "Mizoram", zone: "E", cities: ["Aizawl", "Lunglei", "Champhai"] },
  { state: "Nagaland", zone: "E", cities: ["Kohima", "Dimapur", "Mokokchung"] },
  { state: "Odisha", zone: "D", cities: ["Bhubaneswar", "Cuttack", "Rourkela", "Sambalpur", "Puri"] },
  { state: "Punjab", zone: "C", cities: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali"] },
  { state: "Rajasthan", zone: "B", cities: ["Jaipur", "Jodhpur", "Kota", "Ajmer", "Udaipur", "Bikaner"] },
  { state: "Sikkim", zone: "E", cities: ["Gangtok", "Namchi", "Mangan"] },
  { state: "Tamil Nadu", zone: "A", cities: ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli"] },
  { state: "Telangana", zone: "A", cities: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam"] },
  { state: "Tripura", zone: "E", cities: ["Agartala", "Dharmanagar", "Udaipur"] },
  { state: "Uttar Pradesh", zone: "C", cities: ["Lucknow", "Kanpur", "Agra", "Varanasi", "Allahabad", "Meerut", "Noida", "Ghaziabad"] },
  { state: "Uttarakhand", zone: "C", cities: ["Dehradun", "Haridwar", "Roorkee", "Nainital", "Rishikesh"] },
  { state: "West Bengal", zone: "D", cities: ["Kolkata", "Howrah", "Asansol", "Siliguri", "Durgapur", "Bardhaman"] },
  { state: "Chandigarh", zone: "C", cities: ["Chandigarh"] },
  { state: "Puducherry", zone: "A", cities: ["Puducherry", "Karaikal", "Yanam"] },
  { state: "Andaman & Nicobar", zone: "E", cities: ["Port Blair", "Car Nicobar"] },
  { state: "Dadra & Nagar Haveli", zone: "B", cities: ["Silvassa"] },
  { state: "Lakshadweep", zone: "E", cities: ["Kavaratti", "Agatti"] },
];

const ZONE_BASE: Record<string, number> = {
  A: 40, B: 60, C: 80, D: 100, E: 160, F: 70, J: 130,
};

const ZONE_LABELS: Record<string, string> = {
  A: "South India", B: "West India", C: "North India",
  D: "East India", E: "Northeast India", F: "Central India", J: "J&K / Ladakh",
};

const ZONE_DAYS: Record<string, string> = {
  A: "2–4", B: "3–5", C: "4–6", D: "5–7", E: "7–12", F: "4–6", J: "7–14",
};

function calcShipping(zone: string, method: string): number {
  const base = ZONE_BASE[zone] ?? 80;
  return method === "cod" ? base + 50 : base;
}

export default function Checkout() {
  const { user } = useAuth();
  const { items, totalAmount, clearCart } = useCart();
  const { t } = useLang();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("online");
  const [address, setAddress] = useState(user?.address || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState<number | null>(null);
  const [savedShipping, setSavedShipping] = useState(0);

  if (!user) { setLocation("/login"); return null; }
  if (items.length === 0 && !placed) { setLocation("/cart"); return null; }

  const stateObj = INDIA_STATES.find((s) => s.state === selectedState);
  const zone = stateObj?.zone ?? "";
  const shipping = zone ? calcShipping(zone, paymentMethod) : (paymentMethod === "cod" ? 130 : 80);
  const discount = paymentMethod === "online" ? totalAmount * 0.05 : 0;
  const finalAmount = totalAmount - discount + shipping;

  const handlePlaceOrder = async () => {
    if (!address.trim() || !phone.trim()) {
      toast({ title: "Please enter delivery address and phone", variant: "destructive" }); return;
    }
    if (!selectedState) {
      toast({ title: "Please select your delivery state", variant: "destructive" }); return;
    }
    setPlacing(true);
    try {
      const fullAddress = selectedCity
        ? `${address}, ${selectedCity}, ${selectedState}`
        : `${address}, ${selectedState}`;
      setSavedShipping(shipping);
      const order = await api.createOrder({ paymentMethod, address: fullAddress, phone, location: selectedState });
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
          <h2 className="text-2xl font-bold text-foreground mb-2">{t("orderPlaced")}</h2>
          <p className="text-muted-foreground mb-2 text-sm">Order #{placed} placed successfully!</p>
          {selectedState && (
            <div className="bg-primary/5 rounded-lg p-3 mb-6">
              <p className="text-xs text-primary font-medium">
                📦 Shipping to {selectedState}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Delivery in {zone ? ZONE_DAYS[zone] : "5–7"} business days · ₹{savedShipping} shipping
              </p>
            </div>
          )}
          <div className="space-y-3">
            <Button className="w-full" onClick={() => setLocation(`/orders/${placed}`)}>View Order Details</Button>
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

            {/* Delivery Location */}
            <div className="bg-card rounded-xl border border-card-border p-5">
              <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Truck className="w-5 h-5 text-primary" /> Delivery Location
              </h2>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">State *</Label>
                  <div className="relative">
                    <select
                      value={selectedState}
                      onChange={(e) => { setSelectedState(e.target.value); setSelectedCity(""); }}
                      className="w-full px-3 py-2.5 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">— Select State —</option>
                      {INDIA_STATES.map((s) => (
                        <option key={s.state} value={s.state}>{s.state}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-1.5 block">City / District</Label>
                  <div className="relative">
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      disabled={!selectedState}
                      className="w-full px-3 py-2.5 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors appearance-none cursor-pointer disabled:opacity-50"
                    >
                      <option value="">— Select City —</option>
                      {stateObj?.cities.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>
              </div>

              {selectedState && zone ? (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <Truck className="w-4 h-4 text-primary shrink-0" />
                  <div className="flex-1 min-w-0 text-sm">
                    <p className="font-medium text-foreground">{ZONE_LABELS[zone]}</p>
                    <p className="text-xs text-muted-foreground">Estimated delivery: {ZONE_DAYS[zone]} business days</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-primary text-sm">₹{shipping}</p>
                    <p className="text-xs text-muted-foreground">shipping</p>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-muted/40 border border-dashed border-border text-sm text-muted-foreground text-center">
                  Select a state to see delivery charges & estimated days
                </div>
              )}
            </div>

            {/* Delivery address & phone */}
            <div className="bg-card rounded-xl border border-card-border p-5">
              <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" /> Delivery Details
              </h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="address" className="text-sm font-medium">Full Address *</Label>
                  <textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={3}
                    placeholder={`House No, Street, Area${selectedCity ? `, ${selectedCity}` : ""}${selectedState ? `, ${selectedState}` : ", State"}, PIN Code`}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors resize-none"
                  />
                </div>
                <div>
                  <Label htmlFor="phone" className="text-sm font-medium flex items-center gap-1">
                    <Phone className="w-3 h-3" /> Phone Number *
                  </Label>
                  <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 XXXXXXXXXX" className="mt-1.5" />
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
                >
                  <CreditCard className={`w-8 h-8 mb-2 ${paymentMethod === "online" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="font-semibold text-sm text-foreground">{t("online")}</span>
                  <span className="text-xs text-green-600 font-medium mt-1">5% OFF + lower shipping!</span>
                </button>
                <button
                  onClick={() => setPaymentMethod("cod")}
                  className={`flex flex-col items-center p-4 rounded-xl border-2 transition-all ${paymentMethod === "cod" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                >
                  <Banknote className={`w-8 h-8 mb-2 ${paymentMethod === "cod" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="font-semibold text-sm text-foreground">{t("cod")}</span>
                  <span className="text-xs text-muted-foreground mt-1">+₹50 COD handling</span>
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
                  <p className="text-xs text-muted-foreground mt-2">* Demo only — no real payment processed</p>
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
                    <img
                      src={item.productImage || ""}
                      alt=""
                      className="w-10 h-10 rounded-lg object-cover bg-muted"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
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
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Truck className="w-3 h-3" />
                    Shipping{selectedState ? ` · ${selectedState}` : ""}
                  </span>
                  <span className="font-medium text-foreground">+₹{shipping}</span>
                </div>
                {zone && (
                  <div className="text-xs text-right space-y-0.5">
                    <p className="text-muted-foreground">{ZONE_LABELS[zone]} · {ZONE_DAYS[zone]} days</p>
                    {paymentMethod === "cod" && (
                      <p className="text-orange-500">Includes ₹50 COD handling fee</p>
                    )}
                  </div>
                )}
              </div>

              <Separator className="my-4" />

              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary">₹{finalAmount.toFixed(0)}</span>
              </div>

              {paymentMethod === "online" && discount > 0 && (
                <p className="text-xs text-green-600 text-center mt-1 font-medium">
                  You save ₹{discount.toFixed(0)} with online payment!
                </p>
              )}
              {!selectedState && (
                <p className="text-xs text-orange-500 text-center mt-2 font-medium">
                  ⚠ Select state for final delivery charge
                </p>
              )}

              <Button
                size="lg"
                className="w-full mt-4 gap-2 text-base"
                onClick={handlePlaceOrder}
                disabled={placing}
              >
                {placing
                  ? <><Loader2 className="w-5 h-5 animate-spin" /> Placing Order...</>
                  : <>{t("placeOrder")} — ₹{finalAmount.toFixed(0)}</>
                }
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
