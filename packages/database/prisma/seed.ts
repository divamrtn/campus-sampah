import { PrismaClient } from "../src/generated/prisma";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@campus.local" },
    update: {},
    create: {
      username: "admin",
      email: "admin@campus.local",
      name: "Admin",
      passwordHash,
      role: "admin",
      status: "Aktif",
    },
  });

  console.log("Seed selesai, admin:", admin.username, admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());