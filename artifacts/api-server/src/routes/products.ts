import { Router } from "express";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { eq, ilike, and, sql } from "drizzle-orm";
import { ListProductsQueryParams, GetProductParams } from "@workspace/api-zod";

const router = Router();

// GET /products/featured/top — must come before /:id
router.get("/featured/top", async (req, res) => {
  try {
    const products = await db
      .select({
        product: productsTable,
        categoryName: categoriesTable.name,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(and(eq(productsTable.isFeatured, true), eq(productsTable.isAvailable, true)))
      .orderBy(sql`${productsTable.rating} DESC`)
      .limit(8);

    res.json(products.map(({ product, categoryName }) => ({
      ...product,
      price: Number(product.price),
      originalPrice: product.originalPrice ? Number(product.originalPrice) : undefined,
      rating: product.rating ? Number(product.rating) : 4.5,
      categoryName: categoryName ?? undefined,
      tags: product.tags ? JSON.parse(product.tags) : [],
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to get top products");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /products/random/surprise
router.get("/random/surprise", async (req, res) => {
  try {
    const products = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.isAvailable, true))
      .orderBy(sql`RANDOM()`)
      .limit(1);

    if (!products.length) {
      return res.status(404).json({ error: "No products available" });
    }

    const p = products[0];
    return res.json({
      ...p,
      price: Number(p.price),
      originalPrice: p.originalPrice ? Number(p.originalPrice) : undefined,
      rating: p.rating ? Number(p.rating) : 4.5,
      tags: p.tags ? JSON.parse(p.tags) : [],
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get surprise product");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /products
router.get("/", async (req, res) => {
  try {
    const parsed = ListProductsQueryParams.safeParse(req.query);
    const params = parsed.success ? parsed.data : {};

    const conditions = [eq(productsTable.isAvailable, true)];
    if (params.categoryId) conditions.push(eq(productsTable.categoryId, params.categoryId));
    if (params.search) conditions.push(ilike(productsTable.name, `%${params.search}%`));
    if (params.featured === true) conditions.push(eq(productsTable.isFeatured, true));

    const products = await db
      .select({
        product: productsTable,
        categoryName: categoriesTable.name,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(and(...conditions))
      .orderBy(sql`${productsTable.isFeatured} DESC, ${productsTable.rating} DESC`);

    res.json(products.map(({ product, categoryName }) => ({
      ...product,
      price: Number(product.price),
      originalPrice: product.originalPrice ? Number(product.originalPrice) : undefined,
      rating: product.rating ? Number(product.rating) : 4.5,
      categoryName: categoryName ?? undefined,
      tags: product.tags ? JSON.parse(product.tags) : [],
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list products");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /products/:id
router.get("/:id", async (req, res) => {
  try {
    const parsed = GetProductParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) return res.status(400).json({ error: "Invalid product ID" });

    const products = await db
      .select({
        product: productsTable,
        categoryName: categoriesTable.name,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.id, parsed.data.id))
      .limit(1);

    if (!products.length) return res.status(404).json({ error: "Product not found" });

    const { product, categoryName } = products[0];
    return res.json({
      ...product,
      price: Number(product.price),
      originalPrice: product.originalPrice ? Number(product.originalPrice) : undefined,
      rating: product.rating ? Number(product.rating) : 4.5,
      categoryName: categoryName ?? undefined,
      tags: product.tags ? JSON.parse(product.tags) : [],
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get product");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
