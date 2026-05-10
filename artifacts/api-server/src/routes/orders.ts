import { Router, type IRouter } from "express";
import { db, ordersTable, orderItemsTable, cartItemsTable, productsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";

const router: IRouter = Router();

router.get("/orders", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  let query;
  if (req.userRole === "admin") {
    query = db
      .select({
        id: ordersTable.id,
        userId: ordersTable.userId,
        userName: usersTable.name,
        totalAmount: ordersTable.totalAmount,
        discount: ordersTable.discount,
        shippingFee: ordersTable.shippingFee,
        finalAmount: ordersTable.finalAmount,
        paymentMethod: ordersTable.paymentMethod,
        paymentStatus: ordersTable.paymentStatus,
        orderStatus: ordersTable.orderStatus,
        address: ordersTable.address,
        phone: ordersTable.phone,
        createdAt: ordersTable.createdAt,
      })
      .from(ordersTable)
      .leftJoin(usersTable, eq(ordersTable.userId, usersTable.id))
      .orderBy(ordersTable.createdAt);
  } else {
    query = db
      .select({
        id: ordersTable.id,
        userId: ordersTable.userId,
        userName: usersTable.name,
        totalAmount: ordersTable.totalAmount,
        discount: ordersTable.discount,
        shippingFee: ordersTable.shippingFee,
        finalAmount: ordersTable.finalAmount,
        paymentMethod: ordersTable.paymentMethod,
        paymentStatus: ordersTable.paymentStatus,
        orderStatus: ordersTable.orderStatus,
        address: ordersTable.address,
        phone: ordersTable.phone,
        createdAt: ordersTable.createdAt,
      })
      .from(ordersTable)
      .leftJoin(usersTable, eq(ordersTable.userId, usersTable.id))
      .where(eq(ordersTable.userId, req.userId!))
      .orderBy(ordersTable.createdAt);
  }

  const orders = await query;
  res.json(orders.map((o) => ({
    ...o,
    totalAmount: Number(o.totalAmount),
    discount: Number(o.discount),
    shippingFee: Number(o.shippingFee),
    finalAmount: Number(o.finalAmount),
  })));
});

router.post("/orders", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { paymentMethod, address, phone } = req.body;
  if (!paymentMethod || !address || !phone) {
    res.status(400).json({ error: "Payment method, address and phone required" });
    return;
  }

  const cartItems = await db
    .select({
      id: cartItemsTable.id,
      productId: cartItemsTable.productId,
      quantity: cartItemsTable.quantity,
      price: productsTable.currentPrice,
      name: productsTable.name,
      unit: productsTable.unit,
      imageUrl: productsTable.imageUrl,
      stock: productsTable.stock,
    })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.userId, req.userId!));

  if (!cartItems.length) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const totalAmount = cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const discount = paymentMethod === "online" ? totalAmount * 0.05 : 0;
  const shippingFee = paymentMethod === "cod" ? 50 : 0;
  const finalAmount = totalAmount - discount + shippingFee;

  const [order] = await db.insert(ordersTable).values({
    userId: req.userId!,
    totalAmount: String(totalAmount.toFixed(2)),
    discount: String(discount.toFixed(2)),
    shippingFee: String(shippingFee.toFixed(2)),
    finalAmount: String(finalAmount.toFixed(2)),
    paymentMethod: paymentMethod as "cod" | "online",
    paymentStatus: "pending",
    orderStatus: "placed",
    address,
    phone,
  }).returning();

  const orderItems = cartItems.map((item) => ({
    orderId: order.id,
    productId: item.productId!,
    quantity: item.quantity,
    price: String(item.price),
    subtotal: String((Number(item.price) * item.quantity).toFixed(2)),
  }));

  await db.insert(orderItemsTable).values(orderItems);

  // Reduce stock
  for (const item of cartItems) {
    const newStock = Math.max(0, (item.stock || 0) - item.quantity);
    const stockStatus = newStock === 0 ? "out_of_stock" : newStock <= 10 ? "limited" : "in_stock";
    await db.update(productsTable).set({ stock: newStock, stockStatus: stockStatus as "in_stock" | "limited" | "out_of_stock" }).where(eq(productsTable.id, item.productId!));
  }

  // Clear cart
  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, req.userId!));

  res.status(201).json({
    ...order,
    totalAmount: Number(order.totalAmount),
    discount: Number(order.discount),
    shippingFee: Number(order.shippingFee),
    finalAmount: Number(order.finalAmount),
    userName: null,
  });
});

router.get("/orders/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);

  const conditions = req.userRole === "admin"
    ? eq(ordersTable.id, id)
    : and(eq(ordersTable.id, id), eq(ordersTable.userId, req.userId!));

  const [order] = await db
    .select({
      id: ordersTable.id,
      userId: ordersTable.userId,
      userName: usersTable.name,
      totalAmount: ordersTable.totalAmount,
      discount: ordersTable.discount,
      shippingFee: ordersTable.shippingFee,
      finalAmount: ordersTable.finalAmount,
      paymentMethod: ordersTable.paymentMethod,
      paymentStatus: ordersTable.paymentStatus,
      orderStatus: ordersTable.orderStatus,
      address: ordersTable.address,
      phone: ordersTable.phone,
      createdAt: ordersTable.createdAt,
    })
    .from(ordersTable)
    .leftJoin(usersTable, eq(ordersTable.userId, usersTable.id))
    .where(conditions);

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const items = await db
    .select({
      id: orderItemsTable.id,
      productId: orderItemsTable.productId,
      productName: productsTable.name,
      productImage: productsTable.imageUrl,
      quantity: orderItemsTable.quantity,
      price: orderItemsTable.price,
      subtotal: orderItemsTable.subtotal,
      unit: productsTable.unit,
    })
    .from(orderItemsTable)
    .leftJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
    .where(eq(orderItemsTable.orderId, id));

  res.json({
    ...order,
    totalAmount: Number(order.totalAmount),
    discount: Number(order.discount),
    shippingFee: Number(order.shippingFee),
    finalAmount: Number(order.finalAmount),
    items: items.map((i) => ({
      ...i,
      price: Number(i.price),
      subtotal: Number(i.subtotal),
    })),
  });
});

router.patch("/orders/:id/status", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  const { orderStatus, paymentStatus } = req.body;

  const updates: Record<string, string> = {};
  if (orderStatus) updates.orderStatus = orderStatus;
  if (paymentStatus) updates.paymentStatus = paymentStatus;

  const [updated] = await db.update(ordersTable).set(updates as Parameters<typeof db.update>[0]).where(eq(ordersTable.id, id)).returning();
  if (!updated) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json({
    ...updated,
    totalAmount: Number(updated.totalAmount),
    discount: Number(updated.discount),
    shippingFee: Number(updated.shippingFee),
    finalAmount: Number(updated.finalAmount),
    userName: null,
  });
});

export default router;
