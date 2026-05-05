import { Router } from "express";
import { db, usersTable, ordersTable, orderItemsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { SignupBody, LoginBody } from "@workspace/api-zod";

const router = Router();

const JWT_SECRET = process.env["SESSION_SECRET"] ?? "khang-restaurant-secret-key-2024";

function signToken(userId: number): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "30d" });
}

function verifyToken(token: string): { userId: number } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: number };
  } catch {
    return null;
  }
}

export function authMiddleware(req: any, res: any, next: any) {
  const authHeader = req.headers["authorization"] as string | undefined;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload) return res.status(401).json({ error: "Invalid or expired token" });
  req.userId = payload.userId;
  next();
}

// POST /auth/signup
router.post("/signup", async (req, res) => {
  try {
    const parsed = SignupBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Validation failed", message: String(parsed.error) });
    }

    const { name, email, phone, password } = parsed.data;

    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (existing.length) return res.status(409).json({ error: "Email already registered" });

    const passwordHash = await bcrypt.hash(password, 12);
    const [user] = await db.insert(usersTable).values({ name, email, phone: phone ?? null, passwordHash }).returning();

    const token = signToken(user.id);
    return res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, createdAt: user.createdAt },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to signup");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /auth/login
router.post("/login", async (req, res) => {
  try {
    const parsed = LoginBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Validation failed" });
    }

    const { email, password } = parsed.data;
    const users = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (!users.length) return res.status(401).json({ error: "Invalid email or password" });

    const user = users[0];
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid email or password" });

    const token = signToken(user.id);
    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, createdAt: user.createdAt },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to login");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /auth/profile
router.get("/profile", authMiddleware, async (req: any, res) => {
  try {
    const users = await db.select().from(usersTable).where(eq(usersTable.id, req.userId)).limit(1);
    if (!users.length) return res.status(404).json({ error: "User not found" });
    const u = users[0];
    return res.json({ id: u.id, name: u.name, email: u.email, phone: u.phone, createdAt: u.createdAt });
  } catch (err) {
    req.log.error({ err }, "Failed to get profile");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /auth/orders
router.get("/orders", authMiddleware, async (req: any, res) => {
  try {
    const orders = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.userId, req.userId))
      .orderBy(desc(ordersTable.createdAt));

    const result = await Promise.all(orders.map(async (order) => {
      const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
      return {
        ...order,
        subtotal: Number(order.subtotal),
        tax: Number(order.tax),
        deliveryFee: Number(order.deliveryFee),
        total: Number(order.total),
        items: items.map((i) => ({ ...i, price: Number(i.price), total: Number(i.total) })),
      };
    }));

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to get user orders");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
