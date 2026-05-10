import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { ArrowLeft, ShoppingCart, Leaf, Star, Package, Truck, Info, Minus, Plus } from "lucide-react";
import { api, type Product } from "@/lib/api";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLang, getProductName } from "@/contexts/LanguageContext";
import PriceChart from "@/components/PriceChart";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";

export default function ProductDetail() {
  const [, params] = useRoute("/products/:id");
  const [, setLocation] = useLocation();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const { user } = useAuth();
  const { addItem, items } = useCart();
  const { lang, t } = useLang();
  const { toast } = useToast();

  const cartItem = items.find((i) => i.productId === product?.id);

  useEffect(() => {
    if (!params?.id) return;
    api.product(Number(params.id)).then(setProduct).catch(() => setLocation("/products")).finally(() => setLoading(false));
  }, [params?.id]);

  const handleAddToCart = async () => {
    if (!user) { setLocation("/login"); return; }
    if (user.role !== "user") { toast({ title: "Only buyers can add to cart", variant: "destructive" }); return; }
    if (!product) return;
    setAdding(true);
    try {
      await addItem(product.id, quantity);
      toast({ title: `${getProductName(product, lang)} added to cart!`, description: `Qty: ${quantity} ${product.unit}`, className: "border-primary" });
    } catch (err) {
      toast({ title: String(err), variant: "destructive" });
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-2 gap-8 animate-pulse">
          <div className="bg-card rounded-2xl h-96" />
          <div className="space-y-4">
            <div className="h-8 bg-muted rounded-lg" />
            <div className="h-6 bg-muted rounded-lg w-1/2" />
            <div className="h-24 bg-muted rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const displayName = getProductName(product, lang);
  const stockColor = { in_stock: "text-green-600", limited: "text-orange-500", out_of_stock: "text-red-500" }[product.stockStatus];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <button onClick={() => setLocation("/products")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6" data-testid="button-back">
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </button>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Image */}
          <div className="bg-card rounded-2xl border border-card-border overflow-hidden">
            <img
              src={product.imageUrl}
              alt={displayName}
              className="w-full h-80 sm:h-96 object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/600x400/e8f5e9/2e7d32?text=${encodeURIComponent(displayName)}`; }}
            />
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="flex items-start gap-2 mb-2">
              <div className="flex-1">
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground font-['Poppins']" data-testid="text-product-name">{displayName}</h1>
                {product.categoryName && (
                  <p className="text-muted-foreground text-sm mt-1 flex items-center gap-1">
                    <Leaf className="w-3 h-3 text-primary" /> {product.categoryName}
                  </p>
                )}
              </div>
              {product.season !== "all" && (
                <Badge variant="outline" className="capitalize">{product.season === "summer" ? "☀️" : product.season === "rainy" ? "🌧️" : "❄️"} {product.season}</Badge>
              )}
            </div>

            {/* Price */}
            <div className="bg-accent/50 rounded-xl p-4 mb-4">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-primary" data-testid="text-product-price">₹{product.currentPrice.toFixed(0)}</span>
                <span className="text-muted-foreground">per {product.unit}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">* Price includes seasonal adjustment</p>
            </div>

            {/* Stock info */}
            <div className="flex items-center gap-3 mb-4">
              <span className={`text-sm font-medium ${stockColor} flex items-center gap-1`}>
                <Package className="w-4 h-4" />
                {product.stockStatus === "in_stock" ? "In Stock" : product.stockStatus === "limited" ? `Limited Stock (${product.stock} left)` : "Out of Stock"}
              </span>
              {product.sellerName && (
                <>
                  <Separator orientation="vertical" className="h-4" />
                  <span className="text-sm text-muted-foreground">Sold by: <span className="font-medium text-foreground">{product.sellerName}</span></span>
                </>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <div className="bg-card rounded-xl border border-card-border p-4 mb-4">
                <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2"><Info className="w-4 h-4 text-primary" /> About</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Quantity selector */}
            {product.stockStatus !== "out_of_stock" && (
              <div className="flex items-center gap-4 mb-4">
                <span className="text-sm font-medium text-foreground">Quantity:</span>
                <div className="flex items-center gap-2 bg-card border border-border rounded-xl p-1">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 rounded-lg bg-muted hover:bg-accent flex items-center justify-center transition-colors" data-testid="button-qty-decrease">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-bold text-lg" data-testid="text-quantity">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="w-8 h-8 rounded-lg bg-muted hover:bg-accent flex items-center justify-center transition-colors" data-testid="button-qty-increase">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-sm text-muted-foreground">= ₹{(product.currentPrice * quantity).toFixed(0)}</span>
              </div>
            )}

            {/* Add to cart */}
            {product.stockStatus === "out_of_stock" ? (
              <Button disabled size="lg" className="w-full">{t("outOfStock")}</Button>
            ) : (
              <div className="flex gap-3">
                <Button size="lg" className="flex-1 gap-2" onClick={handleAddToCart} disabled={adding} data-testid="button-addtocart">
                  <ShoppingCart className="w-5 h-5" />
                  {cartItem ? `In Cart (${cartItem.quantity})` : t("addToCart")}
                </Button>
                {user?.role === "user" && (
                  <Button size="lg" variant="outline" onClick={() => { handleAddToCart().then(() => setLocation("/cart")); }} className="flex-1" data-testid="button-buynow">
                    Buy Now
                  </Button>
                )}
              </div>
            )}

            {/* Delivery info */}
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground bg-green-50 dark:bg-green-950/20 rounded-lg p-3">
              <Truck className="w-4 h-4 text-green-600 shrink-0" />
              <span>Free delivery on orders above ₹500. COD available + ₹50 handling fee. <span className="text-green-600 font-medium">5% off on online payment!</span></span>
            </div>
          </div>
        </div>

        {/* Price Chart */}
        <div className="bg-card rounded-2xl border border-card-border p-6">
          <PriceChart productId={product.id} currentPrice={product.currentPrice} productName={displayName} />
        </div>

        {/* Names in other languages */}
        {(product.nameHi || product.nameKn || product.nameTe || product.nameMl || product.nameTa) && (
          <div className="mt-6 bg-card rounded-2xl border border-card-border p-6">
            <h3 className="font-semibold text-foreground mb-4">Product Name in Other Languages</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { lang: "Hindi", value: product.nameHi },
                { lang: "Kannada", value: product.nameKn },
                { lang: "Telugu", value: product.nameTe },
                { lang: "Malayalam", value: product.nameMl },
                { lang: "Tamil", value: product.nameTa },
              ].filter((l) => l.value).map((l) => (
                <div key={l.lang} className="bg-accent/50 rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">{l.lang}</p>
                  <p className="font-semibold text-foreground">{l.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
