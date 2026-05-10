import { Router, type IRouter } from "express";
import { db, productsTable, usersTable, ordersTable } from "@workspace/db";
import { eq, sql, count } from "drizzle-orm";
import { optionalAuth, type AuthRequest } from "../lib/auth";

const router: IRouter = Router();

router.get("/stats/dashboard", optionalAuth, async (_req: AuthRequest, res): Promise<void> => {
  const [productStats] = await db
    .select({
      total: count(),
      inStock: sql<number>`count(*) filter (where stock_status = 'in_stock')`,
      outOfStock: sql<number>`count(*) filter (where stock_status = 'out_of_stock')`,
    })
    .from(productsTable)
    .where(eq(productsTable.isActive, true));

  const [userStats] = await db.select({ total: count() }).from(usersTable);
  const [orderStats] = await db
    .select({
      total: count(),
      revenue: sql<number>`coalesce(sum(cast(final_amount as numeric)), 0)`,
      pending: sql<number>`count(*) filter (where order_status = 'placed')`,
      today: sql<number>`count(*) filter (where date_trunc('day', created_at) = date_trunc('day', now()))`,
    })
    .from(ordersTable);

  res.json({
    totalProducts: Number(productStats?.total || 0),
    totalUsers: Number(userStats?.total || 0),
    totalOrders: Number(orderStats?.total || 0),
    totalRevenue: Number(orderStats?.revenue || 0),
    inStockProducts: Number(productStats?.inStock || 0),
    outOfStockProducts: Number(productStats?.outOfStock || 0),
    pendingOrders: Number(orderStats?.pending || 0),
    todayOrders: Number(orderStats?.today || 0),
  });
});

router.get("/stats/seasonal-prices", optionalAuth, async (_req: AuthRequest, res): Promise<void> => {
  const products = await db
    .select({
      productId: productsTable.id,
      productName: productsTable.name,
      categoryName: sql<string>`(select name from categories where id = products.category_id)`,
      currentPrice: productsTable.currentPrice,
      season: productsTable.season,
    })
    .from(productsTable)
    .where(eq(productsTable.isActive, true))
    .limit(20);

  const month = new Date().getMonth() + 1;
  const currentSeason = month >= 7 && month <= 10 ? "rainy" : month >= 3 && month <= 6 ? "summer" : "winter";

  res.json(products.map((p) => {
    const isHighSeason = p.season === currentSeason || p.season === "all";
    return {
      productId: p.productId,
      productName: p.productName,
      category: p.categoryName || "Unknown",
      currentPrice: Number(p.currentPrice),
      season: p.season,
      trend: isHighSeason ? "rising" : "falling",
      changePercent: isHighSeason ? 12.5 : -8.3,
    };
  }));
});

export default router;
