import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { Plus, Edit3, Trash2, Package, TrendingUp, Eye, Loader2, X, Upload, CheckCircle2 } from "lucide-react";
import { api, type Product, type Category, type Order } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

interface ProductFormData {
  name: string; nameHi: string; nameKn: string; nameTe: string; nameMl: string; nameTa: string;
  description: string; categoryId: string; imageUrl: string; currentPrice: string;
  unit: string; stock: string; season: string;
}

const defaultForm: ProductFormData = {
  name: "", nameHi: "", nameKn: "", nameTe: "", nameMl: "", nameTa: "",
  description: "", categoryId: "1", imageUrl: "", currentPrice: "", unit: "kg", stock: "100", season: "all",
};

export default function SellerDashboard() {
  const { user } = useAuth();
  const { t } = useLang();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductFormData>(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!user || user.role !== "seller") { setLocation("/login"); return null; }

  useEffect(() => {
    Promise.all([
      api.products({ sellerId: user.id }),
      api.categories(),
      api.orders(),
    ]).then(([prods, cats, ords]) => {
      setProducts(prods);
      setCategories(cats);
      setOrders(ords.filter((o) => prods.some(() => true)));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleImageUpload = (file: File) => {
    setImageUploading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setImagePreview(dataUrl);
      setForm((f) => ({ ...f, imageUrl: dataUrl }));
      setImageUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.currentPrice || !form.imageUrl) {
      toast({ title: "Name, price and image are required", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      if (editId) {
        const updated = await api.updateProduct(editId, { ...form, currentPrice: Number(form.currentPrice), stock: Number(form.stock), categoryId: Number(form.categoryId), season: form.season as Product["season"] });
        setProducts((prev) => prev.map((p) => (p.id === editId ? { ...p, ...updated } : p)));
        toast({ title: "Product updated!", className: "border-green-500" });
      } else {
        const created = await api.createProduct({ ...form, currentPrice: Number(form.currentPrice), stock: Number(form.stock), categoryId: Number(form.categoryId), season: form.season as Product["season"] });
        setProducts((prev) => [created, ...prev]);
        toast({ title: "Product listed!", className: "border-green-500" });
      }
      setShowForm(false); setEditId(null); setForm(defaultForm); setImagePreview(null);
    } catch (err) {
      toast({ title: String(err), variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditId(product.id);
    setForm({
      name: product.name, nameHi: product.nameHi || "", nameKn: product.nameKn || "",
      nameTe: product.nameTe || "", nameMl: product.nameMl || "", nameTa: product.nameTa || "",
      description: product.description || "", categoryId: String(product.categoryId),
      imageUrl: product.imageUrl, currentPrice: String(product.currentPrice),
      unit: product.unit, stock: String(product.stock), season: product.season,
    });
    setImagePreview(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to deactivate this product?")) return;
    await api.deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    toast({ title: "Product deactivated" });
  };

  const totalRevenue = orders.reduce((s, o) => s + o.finalAmount, 0);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground font-['Poppins']">{t("sellerDashboard")}</h1>
            <p className="text-muted-foreground text-sm">Welcome, {user.name}</p>
          </div>
          <Button onClick={() => { setShowForm(!showForm); setEditId(null); setForm(defaultForm); setImagePreview(null); }} className="gap-2" data-testid="button-add-product">
            {showForm ? <><X className="w-4 h-4" /> Cancel</> : <><Plus className="w-4 h-4" /> Add Product</>}
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Products", value: products.length, icon: <Package className="w-5 h-5 text-primary" />, color: "bg-green-50 dark:bg-green-950/20" },
            { label: "In Stock", value: products.filter((p) => p.stockStatus === "in_stock").length, icon: <CheckCircle2 className="w-5 h-5 text-green-600" />, color: "bg-green-50 dark:bg-green-950/20" },
            { label: "Orders", value: orders.length, icon: <TrendingUp className="w-5 h-5 text-orange-500" />, color: "bg-orange-50 dark:bg-orange-950/20" },
            { label: "Revenue", value: `₹${totalRevenue.toFixed(0)}`, icon: <TrendingUp className="w-5 h-5 text-blue-500" />, color: "bg-blue-50 dark:bg-blue-950/20" },
          ].map((s, i) => (
            <div key={i} className={`rounded-xl border border-card-border p-4 ${s.color}`}>
              <div className="flex items-center gap-2 mb-2">{s.icon}<span className="text-xs text-muted-foreground">{s.label}</span></div>
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Product Form */}
        {showForm && (
          <div className="bg-card rounded-2xl border border-card-border p-6 mb-8">
            <h2 className="font-bold text-xl text-foreground mb-5">{editId ? "Edit Product" : "Add New Product"}</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Product Name (English) *</Label>
                  <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Organic Tomato" className="mt-1.5" data-testid="input-product-name" />
                </div>
                <div>
                  <Label className="text-sm">Hindi Name</Label>
                  <Input value={form.nameHi} onChange={(e) => setForm((f) => ({ ...f, nameHi: e.target.value }))} placeholder="हिंदी नाम" className="mt-1.5" />
                </div>
                <div>
                  <Label className="text-sm">Kannada Name</Label>
                  <Input value={form.nameKn} onChange={(e) => setForm((f) => ({ ...f, nameKn: e.target.value }))} placeholder="ಕನ್ನಡ ಹೆಸರು" className="mt-1.5" />
                </div>
                <div>
                  <Label className="text-sm">Telugu Name</Label>
                  <Input value={form.nameTe} onChange={(e) => setForm((f) => ({ ...f, nameTe: e.target.value }))} placeholder="తెలుగు పేరు" className="mt-1.5" />
                </div>
              </div>

              <div>
                <Label className="text-sm">Description</Label>
                <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={2} placeholder="Product description..." className="w-full mt-1.5 px-3 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors resize-none" />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm">Category *</Label>
                  <select value={form.categoryId} onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))} className="w-full mt-1.5 h-10 px-3 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" data-testid="select-category">
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                  </select>
                </div>
                <div>
                  <Label className="text-sm">Price (₹) *</Label>
                  <Input type="number" value={form.currentPrice} onChange={(e) => setForm((f) => ({ ...f, currentPrice: e.target.value }))} placeholder="45" className="mt-1.5" data-testid="input-price" />
                </div>
                <div>
                  <Label className="text-sm">Unit *</Label>
                  <select value={form.unit} onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))} className="w-full mt-1.5 h-10 px-3 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                    {["kg", "g", "piece", "dozen", "bunch", "litre"].map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <Label className="text-sm">Stock Quantity</Label>
                  <Input type="number" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} placeholder="100" className="mt-1.5" />
                </div>
                <div>
                  <Label className="text-sm">Season</Label>
                  <select value={form.season} onChange={(e) => setForm((f) => ({ ...f, season: e.target.value }))} className="w-full mt-1.5 h-10 px-3 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                    {["all", "summer", "rainy", "winter"].map((s) => <option key={s} value={s}>{s === "all" ? "All Season" : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
              </div>

              {/* Image upload */}
              <div>
                <Label className="text-sm">Product Image *</Label>
                <div className="mt-1.5 flex gap-3 flex-wrap">
                  <div
                    onClick={() => fileRef.current?.click()}
                    className="w-32 h-32 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-accent/50 transition-colors overflow-hidden"
                    data-testid="dropzone-product-image"
                  >
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); }} />
                    {imagePreview || form.imageUrl ? (
                      <img src={imagePreview || form.imageUrl} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                    ) : imageUploading ? (
                      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                    ) : (
                      <><Upload className="w-6 h-6 text-muted-foreground mb-1" /><span className="text-xs text-muted-foreground">Upload</span></>
                    )}
                  </div>
                  <div className="flex-1 min-w-48">
                    <p className="text-xs text-muted-foreground mb-2">Or enter image URL:</p>
                    <Input value={form.imageUrl.startsWith("data:") ? "" : form.imageUrl} onChange={(e) => { setForm((f) => ({ ...f, imageUrl: e.target.value })); setImagePreview(null); }} placeholder="https://..." data-testid="input-image-url" />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={submitting} className="gap-2" data-testid="button-submit-product">
                  {submitting ? <><Loader2 className="w-4 h-4 animate-spin" />Saving...</> : <><CheckCircle2 className="w-4 h-4" />{editId ? "Update Product" : "List Product"}</>}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditId(null); setForm(defaultForm); setImagePreview(null); }}>Cancel</Button>
              </div>
            </form>
          </div>
        )}

        {/* Products table */}
        <div className="bg-card rounded-2xl border border-card-border overflow-hidden">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h2 className="font-bold text-lg text-foreground">Your Products</h2>
            <span className="text-sm text-muted-foreground">{products.length} listed</span>
          </div>
          {products.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-foreground font-medium mb-1">No products listed yet</p>
              <p className="text-sm text-muted-foreground mb-4">Click "Add Product" to list your first product</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {products.map((p) => (
                <div key={p.id} className="flex items-center gap-4 p-4 hover:bg-accent/30 transition-colors" data-testid={`seller-product-${p.id}`}>
                  <img src={p.imageUrl} alt={p.name} className="w-16 h-16 rounded-xl object-cover bg-muted" onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/64x64/e8f5e9/2e7d32?text=${p.name[0]}`; }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground truncate">{p.name}</p>
                    <p className="text-sm text-muted-foreground">{p.categoryName} • {p.season}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">{p.stockStatus === "in_stock" ? "✅ In Stock" : p.stockStatus === "limited" ? "⚠️ Limited" : "❌ Out"}</Badge>
                      <span className="text-xs text-muted-foreground">{p.stock} units</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-primary">₹{Number(p.currentPrice).toFixed(0)}/{p.unit}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button size="icon" variant="ghost" onClick={() => setLocation(`/products/${p.id}`)} className="h-8 w-8" title="View" data-testid={`button-view-${p.id}`}><Eye className="w-4 h-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => handleEdit(p)} className="h-8 w-8 text-blue-600" title="Edit" data-testid={`button-edit-${p.id}`}><Edit3 className="w-4 h-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => handleDelete(p.id)} className="h-8 w-8 text-destructive" title="Delete" data-testid={`button-delete-${p.id}`}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
