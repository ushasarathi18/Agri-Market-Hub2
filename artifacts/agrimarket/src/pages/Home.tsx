import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, ShieldCheck, Truck, CreditCard, Star, TrendingUp, Sprout, Leaf } from "lucide-react";
import { api, type Product, type Category, type Scheme } from "@/lib/api";
import { useLang, getProductName } from "@/contexts/LanguageContext";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const [, setLocation] = useLocation();
  const { t, lang } = useLang();
  const [categories, setCategories] = useState<Category[]>([]);
  const [vegetables, setVegetables] = useState<Product[]>([]);
  const [fruits, setFruits] = useState<Product[]>([]);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.categories(),
      api.products({ category: "vegetables" }),
      api.products({ category: "fruits" }),
      api.schemes(),
    ]).then(([cats, vegs, fruits, schms]) => {
      setCategories(cats);
      setVegetables(vegs.slice(0, 8));
      setFruits(fruits.slice(0, 8));
      setSchemes(schms.slice(0, 3));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const features = [
    { icon: <Truck className="w-6 h-6 text-primary" />, title: "Fast Delivery", desc: "Fresh from farm to door" },
    { icon: <ShieldCheck className="w-6 h-6 text-primary" />, title: "Quality Assured", desc: "100% fresh & organic" },
    { icon: <CreditCard className="w-6 h-6 text-primary" />, title: "5% Online Discount", desc: t("onlineDiscount") },
    { icon: <Star className="w-6 h-6 text-primary" />, title: "Best Prices", desc: "Seasonal fair pricing" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-green-600 via-green-500 to-emerald-400 dark:from-green-800 dark:via-green-700 dark:to-emerald-600">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-9xl">🌾</div>
          <div className="absolute top-20 right-20 text-8xl">🥦</div>
          <div className="absolute bottom-10 left-1/3 text-7xl">🍎</div>
          <div className="absolute bottom-20 right-10 text-8xl">🌱</div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32">
          <div className="text-center text-white">
            <Badge className="mb-4 bg-white/20 text-white hover:bg-white/30 border-white/30 text-sm px-4 py-1">
              🇮🇳 India's Premier Agricultural Marketplace
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-['Poppins'] mb-4 leading-tight">
              {t("welcome")}
            </h1>
            <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              {t("heroSub")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-white text-green-700 hover:bg-green-50 font-bold text-base px-8 shadow-lg" onClick={() => setLocation("/products")} data-testid="button-shopnow">
                {t("buyNow")} <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/20 font-semibold text-base px-8" onClick={() => setLocation("/schemes")} data-testid="button-schemes">
                Govt Schemes
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap justify-center gap-6 text-white/90 text-sm">
              <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> 100% Fresh Guaranteed</span>
              <span className="flex items-center gap-2"><Truck className="w-4 h-4" /> Free Delivery on ₹500+</span>
              <span className="flex items-center gap-2"><TrendingUp className="w-4 h-4" /> AI-Powered Price Forecasts</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features bar */}
      <section className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-accent transition-colors">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">{f.icon}</div>
                <div>
                  <p className="font-semibold text-sm text-foreground">{f.title}</p>
                  <p className="text-xs text-muted-foreground">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
          <Leaf className="w-6 h-6 text-primary" /> Shop by Category
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setLocation(`/products?category=${cat.slug}`)}
              className="flex flex-col items-center p-4 bg-card rounded-xl border border-card-border hover:border-primary hover:shadow-md transition-all group"
              data-testid={`button-category-${cat.slug}`}
            >
              <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">{cat.icon}</span>
              <span className="text-sm font-medium text-foreground">{cat.name}</span>
              <span className="text-xs text-muted-foreground mt-1">{cat.description?.split(",")[0]}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Vegetables section */}
      <section className="bg-green-50/50 dark:bg-green-950/10 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              🥦 {t("vegetables")}
            </h2>
            <Button variant="outline" size="sm" onClick={() => setLocation("/products?category=vegetables")} className="gap-1" data-testid="button-viewall-vegetables">
              {t("viewAll")} <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-card rounded-xl border border-card-border h-64 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {vegetables.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Fruits section */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              🍎 {t("fruits")}
            </h2>
            <Button variant="outline" size="sm" onClick={() => setLocation("/products?category=fruits")} className="gap-1" data-testid="button-viewall-fruits">
              {t("viewAll")} <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <div key={i} className="bg-card rounded-xl border border-card-border h-64 animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {fruits.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Government Schemes preview */}
      {schemes.length > 0 && (
        <section className="bg-blue-50/50 dark:bg-blue-950/10 py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                🏛️ {t("schemes")}
              </h2>
              <Button variant="outline" size="sm" onClick={() => setLocation("/schemes")} className="gap-1" data-testid="button-viewall-schemes">
                {t("viewAll")} <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {schemes.map((s) => (
                <div key={s.id} onClick={() => setLocation("/schemes")} className="bg-card rounded-xl border border-card-border p-5 hover:shadow-md transition-shadow cursor-pointer hover:border-primary">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-foreground text-sm">{lang === "hi" && s.nameHi ? s.nameHi : s.name}</h3>
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{s.launchYear}</span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{s.description}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-primary font-medium">{s.ministry.split(" ").slice(0, 3).join(" ")}</span>
                    <span className="text-muted-foreground">📞 {s.helplineNumber}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Disease Detection CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="text-5xl">🔬</div>
            <div>
              <h3 className="text-xl font-bold mb-1">AI Plant Disease Detection</h3>
              <p className="text-white/90 text-sm">Upload a photo and get instant diagnosis powered by AI</p>
            </div>
          </div>
          <Button size="lg" className="bg-white text-orange-600 hover:bg-orange-50 font-bold shrink-0" onClick={() => setLocation("/disease-detect")} data-testid="button-disease-detect">
            <Sprout className="w-5 h-5 mr-2" /> Detect Disease
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Leaf className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-lg text-foreground font-['Poppins']">AgriMarket</span>
              </div>
              <p className="text-sm text-muted-foreground">India's premier agricultural marketplace connecting farmers with buyers.</p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">Categories</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {["Vegetables", "Fruits", "Soil & Fertilizers", "Seeds"].map((c) => (
                  <li key={c}><button onClick={() => setLocation(`/products?category=${c.toLowerCase().split(" ")[0]}`)} className="hover:text-primary transition-colors">{c}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">Services</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {[{ label: "Govt Schemes", path: "/schemes" }, { label: "Disease Detection", path: "/disease-detect" }, { label: "AgriBot Chat", path: "/chatbot" }].map((l) => (
                  <li key={l.path}><button onClick={() => setLocation(l.path)} className="hover:text-primary transition-colors">{l.label}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">Account</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {[{ label: "Login", path: "/login" }, { label: "Register", path: "/register" }, { label: "My Orders", path: "/orders" }].map((l) => (
                  <li key={l.path}><button onClick={() => setLocation(l.path)} className="hover:text-primary transition-colors">{l.label}</button></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>© 2026 AgriMarket. Empowering Indian Agriculture 🇮🇳</p>
            <p>Built with ❤️ for Indian Farmers</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
