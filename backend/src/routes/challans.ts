import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { requireAuth, requireRole, AuthRequest } from "../middleware/requireAuth";

const router = Router();
const prisma = new PrismaClient();

router.use(requireAuth);
router.use(requireRole("ADMIN", "SALES", "ACCOUNTS"));

function generateChallanNumber(): string {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CH-${y}${m}${d}-${rand}`;
}

// CREATE challan (Draft or Confirmed)
router.post("/", async (req: AuthRequest, res: Response) => {
  const { customerId, items, status = "DRAFT" } = req.body;
  const userId = req.user!.userId;

  if (!customerId || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "customerId and a non-empty items array are required" });
  }

  if (!["DRAFT", "CONFIRMED"].includes(status)) {
    return res.status(400).json({ error: "status must be DRAFT or CONFIRMED" });
  }

  try {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) return res.status(404).json({ error: "Customer not found" });

    const productIds = items.map((i: any) => i.productId);
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

    if (products.length !== productIds.length) {
      return res.status(404).json({ error: "One or more products not found" });
    }

    const totalQuantity = items.reduce((sum: number, i: any) => sum + Number(i.quantity), 0);
    const challanNumber = generateChallanNumber();

    const challan = await prisma.$transaction(async (tx) => {
      if (status === "CONFIRMED") {
        for (const item of items) {
          const product = await tx.product.findUnique({ where: { id: item.productId } });
          if (!product) throw new Error("PRODUCT_NOT_FOUND");
          if (product.currentStock < Number(item.quantity)) {
            throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
          }
        }

        for (const item of items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { currentStock: { decrement: Number(item.quantity) } },
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              quantity: Number(item.quantity),
              movementType: "OUT",
              reason: `Challan ${challanNumber} confirmed`,
              createdById: userId,
            },
          });
        }
      }

      return tx.challan.create({
        data: {
          challanNumber,
          customerId,
          totalQuantity,
          status,
          createdById: userId,
          items: {
            create: items.map((i: any) => {
              const product = products.find((p) => p.id === i.productId)!;
              return {
                productId: i.productId,
                productNameSnapshot: product.name,
                unitPriceSnapshot: product.unitPrice,
                quantity: Number(i.quantity),
              };
            }),
          },
        },
        include: { items: true, customer: true },
      });
    });

    res.status(201).json(challan);
  } catch (err: any) {
    if (err.message?.startsWith("INSUFFICIENT_STOCK")) {
      const productName = err.message.split(":")[1];
      return res.status(400).json({ error: `Insufficient stock for product: ${productName}` });
    }
    if (err.message === "PRODUCT_NOT_FOUND") {
      return res.status(404).json({ error: "Product not found" });
    }
    res.status(400).json({ error: "Failed to create challan", details: String(err) });
  }
});

// LIST challans
router.get("/", async (req: AuthRequest, res: Response) => {
  const { status, page = "1", limit = "10" } = req.query;
  const pageNum = parseInt(page as string, 10) || 1;
  const limitNum = parseInt(limit as string, 10) || 10;

  const where: any = {};
  if (status) where.status = status;

  const [challans, total] = await Promise.all([
    prisma.challan.findMany({
      where,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      orderBy: { createdAt: "desc" },
      include: { customer: true, items: true },
    }),
    prisma.challan.count({ where }),
  ]);

  res.json({
    data: challans,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
});

// GET single challan detail
router.get("/:id", async (req: AuthRequest, res: Response) => {
  const challan = await prisma.challan.findUnique({
    where: { id: req.params.id },
    include: { customer: true, items: { include: { product: true } } },
  });
  if (!challan) return res.status(404).json({ error: "Challan not found" });
  res.json(challan);
});

// CONFIRM challan — reduces stock atomically, blocks if insufficient
router.put("/:id/confirm", async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const challan = await tx.challan.findUnique({
        where: { id: req.params.id },
        include: { items: true },
      });

      if (!challan) throw new Error("CHALLAN_NOT_FOUND");
      if (challan.status !== "DRAFT") throw new Error("NOT_DRAFT");

      // Check stock for every item first
      for (const item of challan.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) throw new Error("PRODUCT_NOT_FOUND");
        if (product.currentStock < item.quantity) {
          throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
        }
      }

      // All good — reduce stock + log movements
      for (const item of challan.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: { decrement: item.quantity } },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            quantity: item.quantity,
            movementType: "OUT",
            reason: `Challan ${challan.challanNumber} confirmed`,
            createdById: userId,
          },
        });
      }

      const updatedChallan = await tx.challan.update({
        where: { id: req.params.id },
        data: { status: "CONFIRMED" },
        include: { items: true, customer: true },
      });

      return updatedChallan;
    });

    res.json(result);
  } catch (err: any) {
    if (err.message === "CHALLAN_NOT_FOUND") {
      return res.status(404).json({ error: "Challan not found" });
    }
    if (err.message === "NOT_DRAFT") {
      return res.status(400).json({ error: "Only draft challans can be confirmed" });
    }
    if (err.message?.startsWith("INSUFFICIENT_STOCK")) {
      const productName = err.message.split(":")[1];
      return res.status(400).json({ error: `Insufficient stock for product: ${productName}` });
    }
    res.status(500).json({ error: "Failed to confirm challan", details: String(err) });
  }
});

// CANCEL challan — restores stock if it was confirmed
router.put("/:id/cancel", async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const challan = await tx.challan.findUnique({
        where: { id: req.params.id },
        include: { items: true },
      });

      if (!challan) throw new Error("CHALLAN_NOT_FOUND");
      if (challan.status === "CANCELLED") throw new Error("ALREADY_CANCELLED");

      // If it was confirmed, restore stock
      if (challan.status === "CONFIRMED") {
        for (const item of challan.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { currentStock: { increment: item.quantity } },
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              quantity: item.quantity,
              movementType: "IN",
              reason: `Challan ${challan.challanNumber} cancelled — stock restored`,
              createdById: userId,
            },
          });
        }
      }

      const updatedChallan = await tx.challan.update({
        where: { id: req.params.id },
        data: { status: "CANCELLED" },
        include: { items: true, customer: true },
      });

      return updatedChallan;
    });

    res.json(result);
  } catch (err: any) {
    if (err.message === "CHALLAN_NOT_FOUND") {
      return res.status(404).json({ error: "Challan not found" });
    }
    if (err.message === "ALREADY_CANCELLED") {
      return res.status(400).json({ error: "Challan is already cancelled" });
    }
    res.status(500).json({ error: "Failed to cancel challan", details: String(err) });
  }
});

export default router;