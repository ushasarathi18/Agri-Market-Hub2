import { useState } from "react";
import { useLocation } from "wouter";
import { ShoppingCart, TrendingUp, TrendingDown, Minus, Plus, Leaf } from "lucide-react";
import { type Product } from "@/lib/api";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLang, getProductName } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Props { product: Product; }

export default function ProductCard({ product }: Props) {
  const { user } = useAuth();
  const { addItem, items, updateItem, removeItem } = useCart();
  const { lang, t } = useLang();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [adding, setAdding] = useState(false);

  const cartItem = items.find((i) => i.productId === product.id);
  const displayName = getProductName(product, lang);

  const handleAdd = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) { setLocation("/login"); return; }
    if (user.role !== "user") { toast({ title: "Only buyers can add to cart", variant: "destructive" }); return; }
    setAdding(true);
    try {
      await addItem(product.id, 1);
      toast({ title: `${displayName} added to cart!`, className: "border-primary" });
    } catch (err) {
      toast({ title: String(err), variant: "destructive" });
    } finally {
      setAdding(false);
    }
  };

  const handleUpdate = async (e: React.MouseEvent, delta: number) => {
    e.stopPropagation();
    if (!cartItem) return;
    if (cartItem.quantity + delta <= 0) {
      await removeItem(cartItem.id);
    } else {
      await updateItem(cartItem.id, cartItem.quantity + delta);
    }
  };

  const stockBadge = () => {
    if (product.stockStatus === "out_of_stock") return <Badge variant="destructive" className="text-xs">{t("outOfStock")}</Badge>;
    if (product.stockStatus === "limited") return <Badge className="text-xs bg-orange-500 hover:bg-orange-500">{t("limited")}</Badge>;
    return <Badge className="text-xs bg-green-500 hover:bg-green-500">In Stock</Badge>;
  };

  const seasonBadge = () => {
    if (product.season === "all") return null;
    const colors: Record<string, string> = { summer: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300", rainy: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300", winter: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300" };
    const icons: Record<string, string> = { summer: "☀️", rainy: "🌧️", winter: "❄️" };
    return (
      <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${colors[product.season]}`}>
        {icons[product.season]} {product.season}
      </span>
    );
  };

  return (
    <div
      onClick={() => setLocation(`/products/${product.id}`)}
      className="bg-card rounded-xl border border-card-border shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group overflow-hidden flex flex-col"
      data-testid={`card-product-${product.id}`}
    >
      {/* Image */}
      <div className="relative overflow-hidden bg-muted h-44">
        <img
          src={product.imageUrl}
          alt={displayName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/400x300/e8f5e9/2e7d32?text=${encodeURIComponent(displayName)}`; }}
        />
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {stockBadge()}
          {seasonBadge()}
        </div>
        {product.season !== "all" && (
          <div className="absolute top-2 right-2">
            {/* trend indicator */}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-sm text-foreground line-clamp-2 flex-1" data-testid={`text-productname-${product.id}`}>
            {displayName}
          </h3>
        </div>

        {product.categoryName && (
          <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
            <Leaf className="w-3 h-3 text-primary" />
            {product.categoryName}
          </p>
        )}

        {/* Price row */}
        <div className="mt-auto pt-2 flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-primary" data-testid={`text-price-${product.id}`}>
              ₹{product.currentPrice.toFixed(0)}
            </span>
            <span className="text-xs text-muted-foreground ml-1">/{product.unit}</span>
          </div>

          {/* Cart controls */}
          {product.stockStatus === "out_of_stock" ? (
            <Button size="sm" variant="outline" disabled className="text-xs h-8">
              {t("outOfStock")}
            </Button>
          ) : cartItem ? (
            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <Button size="icon" variant="outline" className="h-7 w-7 rounded-full" onClick={(e) => handleUpdate(e, -1)} data-testid={`button-decrease-${product.id}`}>
                <Minus className="w-3 h-3" />
              </Button>
              <span className="text-sm font-bold w-5 text-center" data-testid={`text-qty-${product.id}`}>{cartItem.quantity}</span>
              <Button size="icon" className="h-7 w-7 rounded-full" onClick={(e) => handleUpdate(e, 1)} data-testid={`button-increase-${product.id}`}>
                <Plus className="w-3 h-3" />
              </Button>
            </div>
          ) : (
            <Button size="sm" className="h-8 text-xs gap-1" onClick={handleAdd} disabled={adding} data-testid={`button-addtocart-${product.id}`}>
              <ShoppingCart className="w-3 h-3" />
              {t("addToCart")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
