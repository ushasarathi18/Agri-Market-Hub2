import { useEffect, useState } from "react";
import { useSearch } from "wouter";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { api, type Product, type Category } from "@/lib/api";
import { useLang } from "@/contexts/LanguageContext";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function Products() {
  const search_str = useSearch();
  const urlCategory = new URLSearchParams(search_str).get("category") || "all";

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState(urlCategory);
  const [inStockOnly, setInStockOnly] = useState(false);
  const { t } = useLang();

  // Sync active category whenever URL query param changes
  useEffect(() => {
    setActiveCategory(urlCategory);
    setSearch("");
  }, [urlCategory]);

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api.products({ category: activeCategory === "all" ? undefined : activeCategory, inStock: inStockOnly || undefined, search: search || undefined })
      .then(setProducts).catch(() => setProducts([])).finally(() => setLoading(false));
  }, [activeCategory, inStockOnly, search]);

  const allCategories = [{ id: 0, name: t("allProducts"), slug: "all", icon: "🛒", description: "" }, ...categories];

  const seasonCounts = { all: products.length, summer: products.filter((p) => p.season === "summer").length, rainy: products.filter((p) => p.season === "rainy").length, winter: products.filter((p) => p.season === "winter").length };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground font-['Poppins'] mb-2">{t("allProducts")}</h1>
          <p className="text-muted-foreground">Fresh from Indian farms to your doorstep</p>
        </div>

        {/* Search + Filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder={t("search")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-card"
              data-testid="input-search"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={inStockOnly ? "default" : "outline"}
              size="sm"
              onClick={() => setInStockOnly(!inStockOnly)}
              className="gap-1"
              data-testid="button-instock-filter"
            >
              <SlidersHorizontal className="w-3 h-3" />
              {t("inStock")}
            </Button>
            {search && (
              <Button variant="ghost" size="sm" onClick={() => setSearch("")} className="gap-1">
                <X className="w-3 h-3" /> Clear
              </Button>
            )}
          </div>
        </div>

        <div className="flex gap-6">
          {/* Sidebar categories */}
          <aside className="hidden lg:block w-52 shrink-0">
            <div className="bg-card rounded-xl border border-card-border p-4 sticky top-20">
              <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4" /> Categories
              </h3>
              <ul className="space-y-1">
                {allCategories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => setActiveCategory(cat.slug)}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${activeCategory === cat.slug ? "bg-primary text-white font-semibold" : "text-foreground/80 hover:bg-accent hover:text-primary"}`}
                      data-testid={`button-cat-${cat.slug}`}
                    >
                      <span>{cat.icon}</span>
                      <span className="flex-1 text-left">{cat.name}</span>
                    </button>
                  </li>
                ))}
              </ul>

              {/* Season filter */}
              <div className="mt-6">
                <h3 className="font-semibold text-sm text-foreground mb-3">By Season</h3>
                {[
                  { label: "All Seasons ☀️🌧️❄️", value: "all" },
                  { label: "☀️ Summer", value: "summer" },
                  { label: "🌧️ Rainy", value: "rainy" },
                  { label: "❄️ Winter", value: "winter" },
                ].map((s) => (
                  <div key={s.value} className="flex items-center justify-between py-1.5 text-sm text-muted-foreground">
                    <span>{s.label}</span>
                    <span className="text-xs bg-muted rounded-full px-2 py-0.5">{seasonCounts[s.value as keyof typeof seasonCounts]}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Products grid */}
          <div className="flex-1 min-w-0">
            {/* Mobile category tabs */}
            <div className="lg:hidden flex gap-2 overflow-x-auto pb-2 mb-4">
              {allCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${activeCategory === cat.slug ? "bg-primary text-white" : "bg-card border border-border text-foreground/80 hover:border-primary"}`}
                >
                  {cat.icon} {cat.name}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                {loading ? "Loading..." : `${products.length} product${products.length !== 1 ? "s" : ""} found`}
              </p>
              {search && <Badge variant="outline" className="text-xs">Search: "{search}"</Badge>}
            </div>

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="bg-card rounded-xl border border-card-border h-64 animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🌱</div>
                <p className="text-lg font-medium text-foreground mb-2">{t("noProducts")}</p>
                <p className="text-sm text-muted-foreground mb-4">Try adjusting your filters or search terms</p>
                <Button variant="outline" onClick={() => { setSearch(""); setActiveCategory("all"); setInStockOnly(false); }}>Clear Filters</Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
