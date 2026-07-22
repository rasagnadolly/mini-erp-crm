import { Router } from "express";
import { scryptSync, timingSafeEqual } from "crypto";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();

function verifyPassword(stored: string, plain: string): boolean {
  const [salt, hash] = stored.split(":");
  const derived = scryptSync(plain, salt, 64);
  const hashBuffer = Buffer.from(hash, "hex");
  return derived.length === hashBuffer.length && timingSafeEqual(derived, hashBuffer);
}

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !verifyPassword(user.password, password)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET as string,
    { expiresIn: "8h" }
  );

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

export default router;