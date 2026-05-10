import { Router, type IRouter } from "express";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";

const router: IRouter = Router();

router.get("/cart", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const items = await db
    .select({
      id: cartItemsTable.id,
      productId: cartItemsTable.productId,
      productName: productsTable.name,
      productImage: productsTable.imageUrl,
      price: productsTable.currentPrice,
      quantity: cartItemsTable.quantity,
      unit: productsTable.unit,
    })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.userId, req.userId!));

  const result = items.map((item) => ({
    ...item,
    price: Number(item.price),
    subtotal: Number(item.price) * item.quantity,
  }));

  res.json(result);
});

router.post("/cart", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { productId, quantity } = req.body;
  if (!productId || !quantity) {
    res.status(400).json({ error: "productId and quantity required" });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, Number(productId)));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  // Upsert: if already in cart, update quantity
  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.userId, req.userId!), eq(cartItemsTable.productId, Number(productId))));

  if (existing) {
    const [updated] = await db
      .update(cartItemsTable)
      .set({ quantity: existing.quantity + Number(quantity) })
      .where(eq(cartItemsTable.id, existing.id))
      .returning();
    res.status(201).json({
      id: updated.id,
      productId: updated.productId,
      productName: product.name,
      productImage: product.imageUrl,
      price: Number(product.currentPrice),
      quantity: updated.quantity,
      unit: product.unit,
      subtotal: Number(product.currentPrice) * updated.quantity,
    });
    return;
  }

  const [item] = await db.insert(cartItemsTable).values({
    userId: req.userId!,
    productId: Number(productId),
    quantity: Number(quantity),
  }).returning();

  res.status(201).json({
    id: item.id,
    productId: item.productId,
    productName: product.name,
    productImage: product.imageUrl,
    price: Number(product.currentPrice),
    quantity: item.quantity,
    unit: product.unit,
    subtotal: Number(product.currentPrice) * item.quantity,
  });
});

router.patch("/cart/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  const { quantity } = req.body;

  const [item] = await db.select().from(cartItemsTable).where(and(eq(cartItemsTable.id, id), eq(cartItemsTable.userId, req.userId!)));
  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  const [updated] = await db.update(cartItemsTable).set({ quantity: Number(quantity) }).where(eq(cartItemsTable.id, id)).returning();
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, updated.productId));

  res.json({
    id: updated.id,
    productId: updated.productId,
    productName: product?.name || "",
    productImage: product?.imageUrl || "",
    price: Number(product?.currentPrice || 0),
    quantity: updated.quantity,
    unit: product?.unit || "kg",
    subtotal: Number(product?.currentPrice || 0) * updated.quantity,
  });
});

router.delete("/cart/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  await db.delete(cartItemsTable).where(and(eq(cartItemsTable.id, id), eq(cartItemsTable.userId, req.userId!)));
  res.sendStatus(204);
});

router.delete("/cart", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, req.userId!));
  res.sendStatus(204);
});

export default router;
