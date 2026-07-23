import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { requireAuth, requireRole, AuthRequest } from "../middleware/requireAuth";

const router = Router();
const prisma = new PrismaClient();

router.use(requireAuth);
router.use(requireRole("ADMIN", "WAREHOUSE", "ACCOUNTS"));

// CREATE product
router.post("/", async (req: AuthRequest, res: Response) => {
  const { name, sku, category, unitPrice, currentStock, minStock, location } = req.body;

  if (!name || !sku || unitPrice === undefined) {
    return res.status(400).json({ error: "name, sku, and unitPrice are required" });
  }

  try {
    const product = await prisma.product.create({
      data: {
        name,
        sku,
        category,
        unitPrice,
        currentStock: currentStock ?? 0,
        minStock: minStock ?? 0,
        location,
      },
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: "Failed to create product (SKU may already exist)", details: String(err) });
  }
});

// LIST products (search + pagination + low-stock filter)
router.get("/", async (req: AuthRequest, res: Response) => {
  const { search, lowStock, page = "1", limit = "10" } = req.query;
  const pageNum = parseInt(page as string, 10) || 1;
  const limitNum = parseInt(limit as string, 10) || 10;

  const where: any = {};
  if (search) {
    where.OR = [
      { name: { contains: search as string, mode: "insensitive" } },
      { sku: { contains: search as string, mode: "insensitive" } },
    ];
  }

  let products = await prisma.product.findMany({
    where,
    skip: (pageNum - 1) * limitNum,
    take: limitNum,
    orderBy: { createdAt: "desc" },
  });

  if (lowStock === "true") {
    products = products.filter((p) => p.currentStock <= p.minStock);
  }

  const total = await prisma.product.count({ where });

  res.json({
    data: products,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
});

// GET single product
router.get("/:id", async (req: AuthRequest, res: Response) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

// UPDATE product
router.put("/:id", async (req: AuthRequest, res: Response) => {
  const { name, category, unitPrice, currentStock, minStock, location } = req.body;
  try {
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: { name, category, unitPrice, currentStock, minStock, location },
    });
    res.json(product);
  } catch (err) {
    res.status(404).json({ error: "Product not found or update failed" });
  }
});

// STOCK MOVEMENT — IN or OUT, updates stock + logs movement atomically
router.post("/:id/stock-movement", async (req: AuthRequest, res: Response) => {
  const { quantity, movementType, reason } = req.body;
  const userId = req.user!.userId;

  if (!quantity || quantity <= 0 || !["IN", "OUT"].includes(movementType)) {
    return res.status(400).json({ error: "quantity (>0) and movementType ('IN' or 'OUT') are required" });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id: req.params.id } });
      if (!product) throw new Error("PRODUCT_NOT_FOUND");

      if (movementType === "OUT" && product.currentStock < quantity) {
        throw new Error("INSUFFICIENT_STOCK");
      }

      const newStock =
        movementType === "IN" ? product.currentStock + quantity : product.currentStock - quantity;

      const updatedProduct = await tx.product.update({
        where: { id: req.params.id },
        data: { currentStock: newStock },
      });

      const movement = await tx.stockMovement.create({
        data: {
          productId: req.params.id,
          quantity,
          movementType,
          reason,
          createdById: userId,
        },
      });

      return { updatedProduct, movement };
    });

    res.status(201).json(result);
  } catch (err: any) {
    if (err.message === "PRODUCT_NOT_FOUND") {
      return res.status(404).json({ error: "Product not found" });
    }
    if (err.message === "INSUFFICIENT_STOCK") {
      return res.status(400).json({ error: "Insufficient stock for this OUT movement" });
    }
    res.status(500).json({ error: "Stock movement failed", details: String(err) });
  }
});

export default router;