import { AdminRole, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    throw new Error("ADMIN_PASSWORD is required to seed the admin user.");
  }

  const email = (process.env.ADMIN_EMAIL ?? "admin@firmexpo.com")
    .trim()
    .toLowerCase();
  const name = process.env.ADMIN_NAME?.trim() || "FirmExpo Administrator";
  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.adminUser.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      role: AdminRole.ADMIN,
      isActive: true,
    },
    create: {
      email,
      name,
      passwordHash,
      role: AdminRole.ADMIN,
      isActive: true,
    },
  });

  console.log(`Seeded admin user: ${user.email}`);
}

main()
  .catch((error) => {
    console.error("Failed to seed admin user:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
