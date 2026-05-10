import { useState } from "react";
import { useLocation } from "wouter";
import { Leaf, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

type Role = "user" | "seller";

export default function Register() {
  const { register } = useAuth();
  const { t } = useLang();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [role, setRole] = useState<Role>("user");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) { toast({ title: "Name, email and password are required", variant: "destructive" }); return; }
    if (password.length < 6) { toast({ title: "Password must be at least 6 characters", variant: "destructive" }); return; }
    setLoading(true);
    try {
      await register({ name, email, password, phone: phone || undefined, role, address: address || undefined });
      toast({ title: "Account created successfully!", className: "border-green-500" });
      if (role === "seller") setLocation("/seller");
      else setLocation("/products");
    } catch (err) {
      toast({ title: String(err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Leaf className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground font-['Poppins']">Create Account</h1>
          <p className="text-muted-foreground text-sm mt-1">Join AgriMarket 2026</p>
        </div>

        {/* Role selector */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {([
            { role: "user" as const, label: "Buyer", emoji: "🛒", desc: "Buy fresh produce" },
            { role: "seller" as const, label: "Seller", emoji: "🌾", desc: "Sell your harvest" },
          ]).map((r) => (
            <button
              key={r.role}
              onClick={() => setRole(r.role)}
              className={`flex flex-col items-center p-4 rounded-xl border-2 transition-all ${role === r.role ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
              data-testid={`button-role-${r.role}`}
            >
              <span className="text-2xl mb-1">{r.emoji}</span>
              <span className="font-semibold text-sm text-foreground">{r.label}</span>
              <span className="text-xs text-muted-foreground">{r.desc}</span>
            </button>
          ))}
        </div>

        <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-sm">Full Name *</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="mt-1.5" data-testid="input-name" />
            </div>
            <div>
              <Label htmlFor="email" className="text-sm">Email Address *</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5" data-testid="input-email" />
            </div>
            <div>
              <Label htmlFor="phone" className="text-sm">Phone Number</Label>
              <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 XXXXXXXXXX" className="mt-1.5" data-testid="input-phone" />
            </div>
            <div>
              <Label htmlFor="address" className="text-sm">Address</Label>
              <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Your address" className="mt-1.5" data-testid="input-address" />
            </div>
            <div>
              <Label htmlFor="password" className="text-sm">Password *</Label>
              <div className="relative mt-1.5">
                <Input id="password" type={showPwd ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" className="pr-10" data-testid="input-password" />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {role === "seller" && (
              <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-xl text-xs text-orange-700 dark:text-orange-400">
                ⚠️ Seller accounts may require admin approval before you can list products.
              </div>
            )}

            <Button type="submit" className="w-full h-11 text-base" disabled={loading} data-testid="button-register">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Creating Account...</> : t("register")}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-4">
            Already have an account?{" "}
            <button onClick={() => setLocation("/login")} className="text-primary font-medium hover:underline" data-testid="link-login">
              Login here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
