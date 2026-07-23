import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { requireAuth, requireRole, AuthRequest } from "../middleware/requireAuth";

const router = Router();
const prisma = new PrismaClient();

router.use(requireAuth);
router.use(requireRole("ADMIN", "SALES", "ACCOUNTS"));

// CREATE customer
router.post("/", async (req: AuthRequest, res: Response) => {
  const {
    name, mobile, email, businessName, gstNumber,
    customerType, address, status, followUpDate, notes,
  } = req.body;

  if (!name || !mobile || !customerType) {
    return res.status(400).json({ error: "name, mobile, and customerType are required" });
  }

  try {
    const customer = await prisma.customer.create({
      data: {
        name,
        mobile,
        email,
        businessName,
        gstNumber,
        customerType,
        address,
        status: status || "LEAD",
        followUpDate: followUpDate ? new Date(followUpDate) : null,
        notes: notes ? { create: [{ content: notes }] } : undefined,
      },
    });
    res.status(201).json(customer);
  } catch (err) {
    res.status(400).json({ error: "Failed to create customer", details: String(err) });
  }
});

// LIST customers (search + pagination)
router.get("/", async (req: AuthRequest, res: Response) => {
  const { search, status, page = "1", limit = "10" } = req.query;
  const pageNum = parseInt(page as string, 10) || 1;
  const limitNum = parseInt(limit as string, 10) || 10;

  const where: any = {};
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search as string, mode: "insensitive" } },
      { mobile: { contains: search as string } },
      { businessName: { contains: search as string, mode: "insensitive" } },
    ];
  }

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.count({ where }),
  ]);

  res.json({
    data: customers,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
});

// GET single customer detail (with notes)
router.get("/:id", async (req: AuthRequest, res: Response) => {
  const customer = await prisma.customer.findUnique({
    where: { id: req.params.id },
    include: { notes: { orderBy: { createdAt: "desc" } } },
  });
  if (!customer) return res.status(404).json({ error: "Customer not found" });
  res.json(customer);
});

// UPDATE customer
router.put("/:id", async (req: AuthRequest, res: Response) => {
  const {
    name, mobile, email, businessName, gstNumber,
    customerType, address, status, followUpDate,
  } = req.body;

  try {
    const customer = await prisma.customer.update({
      where: { id: req.params.id },
      data: {
        name, mobile, email, businessName, gstNumber,
        customerType, address, status,
        followUpDate: followUpDate ? new Date(followUpDate) : undefined,
      },
    });
    res.json(customer);
  } catch (err) {
    res.status(404).json({ error: "Customer not found or update failed" });
  }
});

// ADD follow-up note
router.post("/:id/followup", async (req: AuthRequest, res: Response) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: "content is required" });

  try {
    const note = await prisma.note.create({
      data: { content, customerId: req.params.id },
    });
    res.status(201).json(note);
  } catch (err) {
    res.status(404).json({ error: "Customer not found" });
  }
});

export default router;