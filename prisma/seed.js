import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const departments = [
    {
      name: "Sanitation",
      description: "Garbage collection and public cleanliness",
    },
    {
      name: "Public Works",
      description: "Road maintenance and public infrastructure",
    },
    {
      name: "Electrical",
      description: "Streetlights and electrical maintenance",
    },
    {
      name: "Water & Drainage",
      description: "Water supply and drainage management",
    },
  ];

  for (const department of departments) {
    await prisma.department.upsert({
      where: { name: department.name },
      update: {},
      create: department,
    });
  }

  const citizenPlainPassword = process.env.DEMO_CITIZEN_PASSWORD;
  const adminPlainPassword = process.env.DEMO_ADMIN_PASSWORD;

  if (!citizenPlainPassword || !adminPlainPassword) {
    throw new Error(
      "Demo account passwords are missing from environment variables.",
    );
  }

  const citizenPassword = await bcrypt.hash(citizenPlainPassword, 12);
  const adminPassword = await bcrypt.hash(adminPlainPassword, 12);

  await prisma.user.upsert({
    where: { email: "citizen@mcms.com" },
    update: { password: citizenPassword, role: "CITIZEN" },
    create: {
      name: "Demo Citizen",
      email: "citizen@mcms.com",
      password: citizenPassword,
      role: "CITIZEN",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@mcms.com" },
    update: { password: adminPassword, role: "ADMIN" },
    create: {
      name: "System Administrator",
      email: "admin@mcms.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  console.log("Departments seeded successfully!");
  console.log("Demo accounts created successfully!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
