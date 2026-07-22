import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "crypto";


const prisma = new PrismaClient();

async function main() {
  // Use Node's built-in crypto to derive a password hash to avoid external bcrypt dependency
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync("password123", salt, 64).toString("hex");
  // store as salt:hash
  const password = `${salt}:${derived}`;

  const users = [
    { name: "Admin User", email: "admin@erp.com", role: "ADMIN" as const },
    { name: "Sales User", email: "sales@erp.com", role: "SALES" as const },
    { name: "Warehouse User", email: "warehouse@erp.com", role: "WAREHOUSE" as const },
    { name: "Accounts User", email: "accounts@erp.com", role: "ACCOUNTS" as const },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, password },
    });
  }

  console.log("Seed complete. All test users password: password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });