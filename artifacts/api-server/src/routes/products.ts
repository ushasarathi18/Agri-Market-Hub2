import { Router, type IRouter } from "express";
import { db, productsTable, categoriesTable, usersTable, priceHistoryTable } from "@workspace/db";
import { eq, and, like, or, sql } from "drizzle-orm";
import { requireAuth, optionalAuth, type AuthRequest } from "../lib/auth";

const router: IRouter = Router();

// Seasonal price multiplier based on current month
function getSeasonalMultiplier(season: string): number {
  const month = new Date().getMonth() + 1; // 1-12
  // Rainy season: Jul-Oct, Summer: Mar-Jun, Winter: Nov-Feb
  const currentSeason = month >= 7 && month <= 10 ? "rainy" : month >= 3 && month <= 6 ? "summer" : "winter";
  if (season === "all") return 1.0;
  if (season === currentSeason) return 1.15; // 15% higher in peak season
  if ((season === "summer" && currentSeason === "winter") || (season === "winter" && currentSeason === "summer")) return 0.85;
  return 1.0;
}

router.get("/products", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const { category, inStock, search, sellerId } = req.query;

  let query = db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      nameHi: productsTable.nameHi,
      nameKn: productsTable.nameKn,
      nameTe: productsTable.nameTe,
      nameMl: productsTable.nameMl,
      nameTa: productsTable.nameTa,
      description: productsTable.description,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      imageUrl: productsTable.imageUrl,
      currentPrice: productsTable.currentPrice,
      unit: productsTable.unit,
      stock: productsTable.stock,
      stockStatus: productsTable.stockStatus,
      sellerId: productsTable.sellerId,
      sellerName: usersTable.name,
      season: productsTable.season,
      isActive: productsTable.isActive,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .leftJoin(usersTable, eq(productsTable.sellerId, usersTable.id));

  const conditions = [eq(productsTable.isActive, true)];

  if (category && category !== "all") {
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, String(category)));
    if (cat) conditions.push(eq(productsTable.categoryId, cat.id));
  }
  if (inStock === "true") conditions.push(sql`${productsTable.stockStatus} != 'out_of_stock'`);
  if (sellerId) conditions.push(eq(productsTable.sellerId, Number(sellerId)));
  if (search) {
    conditions.push(or(
      like(productsTable.name, `%${search}%`),
      like(productsTable.description, `%${search}%`)
    ) as ReturnType<typeof eq>);
  }

  const products = await query.where(and(...conditions)).orderBy(productsTable.createdAt);

  const formatted = products.map((p) => ({
    ...p,
    currentPrice: Number(p.currentPrice) * getSeasonalMultiplier(p.season),
  }));

  res.json(formatted);
});

router.post("/products", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  if (req.userRole !== "seller" && req.userRole !== "admin") {
    res.status(403).json({ error: "Only sellers and admins can create products" });
    return;
  }
  const { name, nameHi, nameKn, nameTe, nameMl, nameTa, description, categoryId, imageUrl, currentPrice, unit, stock, season } = req.body;
  if (!name || !categoryId || !imageUrl || !currentPrice || !unit || stock === undefined) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const stockNum = Number(stock);
  const stockStatus = stockNum === 0 ? "out_of_stock" : stockNum <= 10 ? "limited" : "in_stock";

  const [product] = await db.insert(productsTable).values({
    name, nameHi: nameHi || null, nameKn: nameKn || null, nameTe: nameTe || null, nameMl: nameMl || null, nameTa: nameTa || null,
    description: description || null, categoryId: Number(categoryId), imageUrl, currentPrice: String(currentPrice),
    unit, stock: stockNum, stockStatus: stockStatus as "in_stock" | "limited" | "out_of_stock",
    sellerId: req.userRole === "seller" ? req.userId : null,
    season: (season || "all") as "all" | "summer" | "rainy" | "winter",
    isActive: true,
  }).returning();

  // Seed initial price history
  const today = new Date().toISOString().split("T")[0];
  const basePrice = Number(currentPrice);
  const historyEntries = [];
  for (let i = 6; i >= 1; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const variation = 1 + (Math.random() * 0.2 - 0.1);
    historyEntries.push({ productId: product.id, price: String((basePrice * variation).toFixed(2)), date: d.toISOString().split("T")[0], type: "historical" });
  }
  historyEntries.push({ productId: product.id, price: String(basePrice), date: today, type: "today" });
  for (let i = 1; i <= 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const variation = 1 + (Math.random() * 0.25 - 0.1);
    historyEntries.push({ productId: product.id, price: String((basePrice * variation).toFixed(2)), date: d.toISOString().split("T")[0], type: "forecast" });
  }
  await db.insert(priceHistoryTable).values(historyEntries);

  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, product.categoryId));
  res.status(201).json({ ...product, categoryName: cat?.name || null, sellerName: null, currentPrice: Number(product.currentPrice) });
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);

  const [product] = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      nameHi: productsTable.nameHi,
      nameKn: productsTable.nameKn,
      nameTe: productsTable.nameTe,
      nameMl: productsTable.nameMl,
      nameTa: productsTable.nameTa,
      description: productsTable.description,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      imageUrl: productsTable.imageUrl,
      currentPrice: productsTable.currentPrice,
      unit: productsTable.unit,
      stock: productsTable.stock,
      stockStatus: productsTable.stockStatus,
      sellerId: productsTable.sellerId,
      sellerName: usersTable.name,
      season: productsTable.season,
      isActive: productsTable.isActive,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .leftJoin(usersTable, eq(productsTable.sellerId, usersTable.id))
    .where(eq(productsTable.id, id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json({ ...product, currentPrice: Number(product.currentPrice) * getSeasonalMultiplier(product.season) });
});

router.patch("/products/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);

  const [existing] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!existing) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  if (req.userRole === "seller" && existing.sellerId !== req.userId) {
    res.status(403).json({ error: "Not your product" });
    return;
  }

  const updates: Record<string, unknown> = {};
  const allowedFields = ["name", "nameHi", "nameKn", "nameTe", "nameMl", "nameTa", "description", "imageUrl", "currentPrice", "unit", "stock", "stockStatus", "season", "isActive"];
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (field === "currentPrice") updates.currentPrice = String(req.body[field]);
      else updates[field] = req.body[field];
    }
  }

  if (updates.stock !== undefined) {
    const stockNum = Number(updates.stock);
    if (!updates.stockStatus) {
      updates.stockStatus = stockNum === 0 ? "out_of_stock" : stockNum <= 10 ? "limited" : "in_stock";
    }
  }

  const [updated] = await db.update(productsTable).set(updates as Parameters<typeof db.update>[0]).where(eq(productsTable.id, id)).returning();
  res.json({ ...updated, currentPrice: Number(updated.currentPrice) });
});

router.delete("/products/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);

  const [existing] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!existing) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  if (req.userRole === "seller" && existing.sellerId !== req.userId) {
    res.status(403).json({ error: "Not your product" });
    return;
  }

  await db.update(productsTable).set({ isActive: false }).where(eq(productsTable.id, id));
  res.sendStatus(204);
});

router.get("/products/:id/price-history", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);

  const history = await db
    .select()
    .from(priceHistoryTable)
    .where(eq(priceHistoryTable.productId, id))
    .orderBy(priceHistoryTable.date);

  if (!history.length) {
    // Generate on the fly if missing
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    const basePrice = Number(product.currentPrice);
    const points = [];
    for (let i = 6; i >= 1; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      points.push({ date: d.toISOString().split("T")[0], price: basePrice * (1 + (Math.random() * 0.2 - 0.1)), type: "historical" });
    }
    points.push({ date: new Date().toISOString().split("T")[0], price: basePrice, type: "today" });
    for (let i = 1; i <= 7; i++) {
      const d = new Date(); d.setDate(d.getDate() + i);
      points.push({ date: d.toISOString().split("T")[0], price: basePrice * (1 + (Math.random() * 0.25 - 0.1)), type: "forecast" });
    }
    res.json(points);
    return;
  }

  res.json(history.map((h) => ({ date: h.date, price: Number(h.price), type: h.type })));
});

export default router;
