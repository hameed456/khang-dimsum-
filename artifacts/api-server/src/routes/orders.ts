import { Router } from "express";
import { db, ordersTable, orderItemsTable, productsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateOrderBody, GetOrderParams, TrackOrderParams } from "@workspace/api-zod";

const router = Router();

function generateOrderId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "KHG-";
  for (let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

// POST /orders
router.post("/", async (req, res) => {
  try {
    const parsed = CreateOrderBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Validation failed", message: String(parsed.error) });
    }

    const { customerName, customerPhone, customerEmail, deliveryAddress, paymentMethod, items, notes } = parsed.data;

    // Validate items and compute totals
    let subtotal = 0;
    const resolvedItems: { productId: number; productName: string; quantity: number; price: number; total: number }[] = [];

    for (const item of items) {
      const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId)).limit(1);
      if (!product) return res.status(400).json({ error: `Product ${item.productId} not found` });
      const price = Number(product.price);
      const itemTotal = price * item.quantity;
      subtotal += itemTotal;
      resolvedItems.push({ productId: item.productId, productName: product.name, quantity: item.quantity, price, total: itemTotal });
    }

    const tax = Math.round(subtotal * 0.05 * 100) / 100;
    const deliveryFee = subtotal < 500 ? 50 : 0;
    const total = subtotal + tax + deliveryFee;

    const orderId = generateOrderId();

    const [order] = await db.insert(ordersTable).values({
      orderId,
      customerName,
      customerPhone,
      customerEmail: customerEmail ?? null,
      deliveryAddress,
      paymentMethod,
      status: "received",
      subtotal: String(subtotal),
      tax: String(tax),
      deliveryFee: String(deliveryFee),
      total: String(total),
      notes: notes ?? null,
    }).returning();

    // Insert order items
    const insertedItems = await db.insert(orderItemsTable).values(
      resolvedItems.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        price: String(item.price),
        total: String(item.total),
      }))
    ).returning();

    return res.status(201).json({
      ...order,
      subtotal: Number(order.subtotal),
      tax: Number(order.tax),
      deliveryFee: Number(order.deliveryFee),
      total: Number(order.total),
      items: insertedItems.map((i) => ({ ...i, price: Number(i.price), total: Number(i.total) })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create order");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /orders/track/:orderId
router.get("/track/:orderId", async (req, res) => {
  try {
    const parsed = TrackOrderParams.safeParse({ orderId: req.params.orderId });
    if (!parsed.success) return res.status(400).json({ error: "Invalid order ID" });

    const orders = await db.select().from(ordersTable).where(eq(ordersTable.orderId, parsed.data.orderId)).limit(1);
    if (!orders.length) return res.status(404).json({ error: "Order not found" });

    const order = orders[0];
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));

    return res.json({
      ...order,
      subtotal: Number(order.subtotal),
      tax: Number(order.tax),
      deliveryFee: Number(order.deliveryFee),
      total: Number(order.total),
      items: items.map((i) => ({ ...i, price: Number(i.price), total: Number(i.total) })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to track order");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /orders/:id
router.get("/:id", async (req, res) => {
  try {
    const parsed = GetOrderParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) return res.status(400).json({ error: "Invalid order ID" });

    const orders = await db.select().from(ordersTable).where(eq(ordersTable.id, parsed.data.id)).limit(1);
    if (!orders.length) return res.status(404).json({ error: "Order not found" });

    const order = orders[0];
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));

    return res.json({
      ...order,
      subtotal: Number(order.subtotal),
      tax: Number(order.tax),
      deliveryFee: Number(order.deliveryFee),
      total: Number(order.total),
      items: items.map((i) => ({ ...i, price: Number(i.price), total: Number(i.total) })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get order");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
