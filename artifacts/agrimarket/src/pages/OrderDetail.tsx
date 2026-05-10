import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { ArrowLeft, Download, CheckCircle2, Truck, XCircle, Clock, Package } from "lucide-react";
import { api, type OrderDetail as OD } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

const STATUS_STEPS = ["placed", "confirmed", "shipped", "delivered"];

export default function OrderDetail() {
  const [, params] = useRoute("/orders/:id");
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLang();
  const { toast } = useToast();
  const [order, setOrder] = useState<OD | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    api.order(Number(params.id)).then(setOrder).catch(() => setLocation("/orders")).finally(() => setLoading(false));
  }, [params?.id]);

  const downloadSlip = async () => {
    if (!order) return;
    setDownloading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ orientation: "portrait", format: "a4" });
      const pageW = 210;

      // Header
      doc.setFillColor(22, 163, 74);
      doc.rect(0, 0, pageW, 40, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont("helvetica", "bold");
      doc.text("AgriMarket 2026", 20, 18);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("India's Premier Agricultural Marketplace", 20, 28);
      doc.text("PAYMENT RECEIPT", 160, 18);

      // Order info
      doc.setTextColor(30, 30, 30);
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(`Order #${order.id}`, 20, 55);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Date: ${new Date(order.createdAt).toLocaleString("en-IN")}`, 20, 65);
      doc.text(`Status: ${order.orderStatus.toUpperCase()}`, 20, 73);
      doc.text(`Payment: ${order.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"}`, 20, 81);
      doc.text(`Payment Status: ${order.paymentStatus.toUpperCase()}`, 20, 89);

      // Customer info
      doc.setFillColor(240, 253, 244);
      doc.rect(15, 98, pageW - 30, 30, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text("Customer Details:", 20, 108);
      doc.setFont("helvetica", "normal");
      doc.text(`Name: ${order.userName || user?.name || "Customer"}`, 20, 116);
      doc.text(`Phone: ${order.phone}`, 20, 124);
      doc.text(`Address: ${order.address}`, 20, 132, { maxWidth: 170 });

      // Items table
      let y = 155;
      doc.setFillColor(22, 163, 74);
      doc.rect(15, y, pageW - 30, 8, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("Item", 20, y + 5.5);
      doc.text("Qty", 115, y + 5.5);
      doc.text("Price", 135, y + 5.5);
      doc.text("Subtotal", 160, y + 5.5);
      y += 12;
      doc.setTextColor(30, 30, 30);
      doc.setFont("helvetica", "normal");

      for (const item of (order.items || [])) {
        doc.text(item.productName || "Item", 20, y, { maxWidth: 90 });
        doc.text(`${item.quantity} ${item.unit || "kg"}`, 115, y);
        doc.text(`₹${item.price.toFixed(2)}`, 135, y);
        doc.text(`₹${item.subtotal.toFixed(2)}`, 160, y);
        y += 8;
        if (y > 250) { doc.addPage(); y = 20; }
      }

      // Totals
      y += 5;
      doc.setDrawColor(22, 163, 74);
      doc.line(15, y, pageW - 15, y);
      y += 8;
      doc.setFontSize(10);
      doc.text("Subtotal:", 130, y); doc.text(`₹${order.totalAmount.toFixed(2)}`, 170, y); y += 8;
      if (order.discount > 0) { doc.setTextColor(22, 163, 74); doc.text("Discount (5%):", 130, y); doc.text(`-₹${order.discount.toFixed(2)}`, 170, y); doc.setTextColor(30, 30, 30); y += 8; }
      if (order.shippingFee > 0) { doc.text("Shipping:", 130, y); doc.text(`+₹${order.shippingFee.toFixed(2)}`, 170, y); y += 8; }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setFillColor(240, 253, 244);
      doc.rect(125, y - 2, pageW - 140, 10, "F");
      doc.text("TOTAL:", 130, y + 6); doc.text(`₹${order.finalAmount.toFixed(2)}`, 170, y + 6);

      // Footer
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 100, 100);
      doc.text("Thank you for shopping with AgriMarket 2026!", pageW / 2, 280, { align: "center" });
      doc.text("This is a computer-generated receipt. No signature required.", pageW / 2, 286, { align: "center" });

      doc.save(`AgriMarket_Order_${order.id}.pdf`);
      toast({ title: "Payment slip downloaded!", className: "border-green-500" });
    } catch (err) {
      toast({ title: "Failed to generate PDF", variant: "destructive" });
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!order) return null;

  const currentStep = STATUS_STEPS.indexOf(order.orderStatus);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <button onClick={() => setLocation("/orders")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors" data-testid="button-back">
            <ArrowLeft className="w-4 h-4" /> Back to Orders
          </button>
          <Button onClick={downloadSlip} disabled={downloading} className="gap-2" data-testid="button-download-slip">
            <Download className="w-4 h-4" />
            {downloading ? "Generating..." : t("downloadSlip")}
          </Button>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 mb-6">
          {/* Order info */}
          <div className="bg-card rounded-xl border border-card-border p-5">
            <h2 className="font-bold text-lg text-foreground mb-3">Order #{order.id}</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Date</span><span>{new Date(order.createdAt).toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Payment</span><span className="capitalize">{order.paymentMethod === "cod" ? "💵 Cash on Delivery" : "💳 Online"}</span></div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Status</span>
                <span className={`font-medium ${order.paymentStatus === "paid" ? "text-green-600" : order.paymentStatus === "failed" ? "text-red-500" : "text-orange-500"}`}>
                  {order.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span>{order.phone}</span></div>
              <div><span className="text-muted-foreground block mb-1">Address</span><span className="text-foreground">{order.address}</span></div>
            </div>
          </div>

          {/* Status tracker */}
          <div className="bg-card rounded-xl border border-card-border p-5">
            <h2 className="font-bold text-lg text-foreground mb-4">Order Status</h2>
            {order.orderStatus === "cancelled" ? (
              <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-950/20 rounded-xl">
                <XCircle className="w-8 h-8 text-red-500" />
                <div><p className="font-semibold text-red-600">Order Cancelled</p><p className="text-sm text-muted-foreground">This order was cancelled</p></div>
              </div>
            ) : (
              <div className="space-y-3">
                {STATUS_STEPS.map((step, i) => (
                  <div key={step} className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${i <= currentStep ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                      {i < currentStep ? <CheckCircle2 className="w-4 h-4" /> : i === 0 ? <Clock className="w-4 h-4" /> : i === 2 ? <Truck className="w-4 h-4" /> : <Package className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium capitalize ${i <= currentStep ? "text-foreground" : "text-muted-foreground"}`}>
                        {step === "placed" ? "Order Placed" : step === "confirmed" ? "Confirmed" : step === "shipped" ? "Shipped" : "Delivered"}
                      </p>
                    </div>
                    {i === currentStep && <Badge className="text-xs bg-primary">Current</Badge>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Order items */}
        <div className="bg-card rounded-xl border border-card-border p-5 mb-6">
          <h2 className="font-bold text-lg text-foreground mb-4">Items Ordered</h2>
          <div className="space-y-3">
            {(order.items || []).map((item) => (
              <div key={item.id} className="flex items-center gap-4" data-testid={`order-item-${item.id}`}>
                <img src={item.productImage || ""} alt="" className="w-14 h-14 rounded-lg object-cover bg-muted" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground text-sm truncate">{item.productName}</p>
                  <p className="text-xs text-muted-foreground">{item.quantity} {item.unit} × ₹{item.price.toFixed(0)}</p>
                </div>
                <span className="font-semibold text-foreground">₹{item.subtotal.toFixed(0)}</span>
              </div>
            ))}
          </div>

          <Separator className="my-4" />

          <div className="space-y-2 text-sm max-w-xs ml-auto">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>₹{order.totalAmount.toFixed(0)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-₹{order.discount.toFixed(0)}</span></div>}
            {order.shippingFee > 0 && <div className="flex justify-between text-muted-foreground"><span>Shipping</span><span>+₹{order.shippingFee.toFixed(0)}</span></div>}
            <Separator />
            <div className="flex justify-between font-bold text-base">
              <span>{t("total")}</span><span className="text-primary">₹{order.finalAmount.toFixed(0)}</span>
            </div>
          </div>
        </div>

        {/* Admin: update status */}
        {user?.role === "admin" && (
          <div className="bg-card rounded-xl border border-card-border p-5">
            <h3 className="font-semibold text-foreground mb-3">Update Order Status</h3>
            <div className="flex flex-wrap gap-2">
              {(["placed", "confirmed", "shipped", "delivered", "cancelled"] as const).map((s) => (
                <Button key={s} variant={order.orderStatus === s ? "default" : "outline"} size="sm" className="capitalize"
                  onClick={async () => { const updated = await api.updateOrderStatus(order.id, { orderStatus: s }); setOrder({ ...order, ...updated }); }}>
                  {s}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
