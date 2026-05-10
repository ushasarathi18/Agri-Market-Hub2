import { useState } from "react";
import { useLocation } from "wouter";
import { Leaf, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

type Role = "user" | "seller" | "admin";

const ROLE_CONFIG: Record<Role, { label: string; emoji: string; color: string; bg: string }> = {
  user: { label: "Buyer", emoji: "🛒", color: "border-green-500 text-green-700 dark:text-green-400", bg: "bg-green-50 dark:bg-green-950/20" },
  seller: { label: "Seller", emoji: "🌾", color: "border-orange-500 text-orange-700 dark:text-orange-400", bg: "bg-orange-50 dark:bg-orange-950/20" },
  admin: { label: "Admin", emoji: "⚙️", color: "border-blue-500 text-blue-700 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-950/20" },
};

export default function Login() {
  const { login } = useAuth();
  const { t } = useLang();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [role, setRole] = useState<Role>("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast({ title: "Please enter email and password", variant: "destructive" }); return; }
    setLoading(true);
    try {
      await login(email, password, role);
      toast({ title: `Welcome back!`, className: "border-green-500" });
      if (role === "seller") setLocation("/seller");
      else if (role === "admin") setLocation("/admin");
      else setLocation("/");
    } catch (err) {
      toast({ title: String(err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts: Record<Role, { email: string; password: string }> = {
    user: { email: "user@agrimarket.com", password: "admin123" },
    seller: { email: "seller@agrimarket.com", password: "admin123" },
    admin: { email: "admin@agrimarket.com", password: "admin123" },
  };

  const fillDemo = () => {
    setEmail(demoAccounts[role].email);
    setPassword(demoAccounts[role].password);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Leaf className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground font-['Poppins']">Welcome to AgriMarket</h1>
          <p className="text-muted-foreground text-sm mt-1">Sign in to your account</p>
        </div>

        {/* Role selector */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          {(Object.entries(ROLE_CONFIG) as [Role, typeof ROLE_CONFIG[Role]][]).map(([r, cfg]) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all ${role === r ? `${cfg.color.replace("text-", "border-").split(" ")[0]} ${cfg.bg}` : "border-border hover:border-primary/50"}`}
              data-testid={`button-role-${r}`}
            >
              <span className="text-2xl mb-1">{cfg.emoji}</span>
              <span className={`text-xs font-semibold ${role === r ? cfg.color.split(" ").slice(1).join(" ") : "text-foreground"}`}>{cfg.label}</span>
            </button>
          ))}
        </div>

        {/* Form */}
        <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="email" className="text-sm">Email Address</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5" data-testid="input-email" autoComplete="email" />
            </div>
            <div>
              <Label htmlFor="password" className="text-sm">Password</Label>
              <div className="relative mt-1.5">
                <Input id="password" type={showPwd ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="pr-10" data-testid="input-password" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full h-11 text-base" disabled={loading} data-testid="button-login">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Logging in...</> : t("login")}
            </Button>
          </form>

          {/* Demo account */}
          <div className="mt-4 p-3 bg-muted/60 rounded-xl">
            <p className="text-xs text-muted-foreground text-center mb-2">Quick demo access</p>
            <Button variant="outline" size="sm" className="w-full text-xs" onClick={fillDemo} data-testid="button-demo">
              Use Demo {ROLE_CONFIG[role].label} Account
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-4">
            Don't have an account?{" "}
            <button onClick={() => setLocation("/register")} className="text-primary font-medium hover:underline" data-testid="link-register">
              Register here
            </button>
          </p>
        </div>

        {/* Demo credentials display */}
        <div className="mt-4 p-4 bg-card rounded-xl border border-card-border text-xs text-muted-foreground">
          <p className="font-semibold text-foreground mb-2">Demo Accounts:</p>
          {Object.entries(demoAccounts).map(([r, acc]) => (
            <p key={r} className="mb-1"><span className="capitalize font-medium">{r}:</span> {acc.email} / {acc.password}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
