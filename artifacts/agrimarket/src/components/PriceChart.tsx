import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, ResponsiveContainer } from "recharts";
import { api, type PricePoint } from "@/lib/api";
import { useLang } from "@/contexts/LanguageContext";
import { TrendingUp, TrendingDown } from "lucide-react";

interface Props { productId: number; currentPrice: number; productName: string; }

interface ChartPoint { date: string; historical?: number; today?: number; forecast?: number; label: string; }

export default function PriceChart({ productId, currentPrice, productName }: Props) {
  const [data, setData] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLang();

  useEffect(() => {
    api.priceHistory(productId).then((pts: PricePoint[]) => {
      const formatted = pts.map((p) => ({
        date: p.date,
        label: new Date(p.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
        historical: p.type === "historical" ? Number(p.price) : undefined,
        today: p.type === "today" ? Number(p.price) : undefined,
        forecast: p.type === "forecast" || p.type === "today" ? Number(p.price) : undefined,
      }));
      setData(formatted);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [productId]);

  if (loading) return <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Loading chart...</div>;
  if (!data.length) return null;

  const allPrices = data.flatMap((d) => [d.historical, d.today, d.forecast].filter(Boolean) as number[]);
  const minPrice = Math.min(...allPrices) * 0.92;
  const maxPrice = Math.max(...allPrices) * 1.08;
  const lastForecast = data.filter((d) => d.forecast).slice(-1)[0]?.forecast;
  const trend = lastForecast ? (lastForecast > currentPrice ? "up" : "down") : null;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm text-foreground">{t("priceHistory")}</h3>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${trend === "up" ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400" : "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400"}`}>
            {trend === "up" ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend === "up" ? "Price Rising" : "Price Falling"}
          </div>
        )}
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="label" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} interval="preserveStartEnd" />
          <YAxis domain={[minPrice, maxPrice]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `₹${v.toFixed(0)}`} width={50} />
          <Tooltip
            contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
            formatter={(value: number) => [`₹${value.toFixed(2)}`, ""]}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
          <ReferenceLine y={currentPrice} stroke="hsl(var(--primary))" strokeDasharray="4 4" label={{ value: "Current", fontSize: 10, fill: "hsl(var(--primary))" }} />
          <Line type="monotone" dataKey="historical" stroke="hsl(var(--chart-3))" strokeWidth={2} dot={{ r: 2 }} name="Historical" connectNulls />
          <Line type="monotone" dataKey="forecast" stroke="hsl(var(--chart-2))" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 2 }} name="Forecast" connectNulls />
          <Line type="monotone" dataKey="today" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 5 }} name="Today" connectNulls />
        </LineChart>
      </ResponsiveContainer>
      <p className="text-xs text-muted-foreground mt-1 text-center">* Forecast based on seasonal trends and market analysis</p>
    </div>
  );
}
