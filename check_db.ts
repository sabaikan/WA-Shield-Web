import { PrismaClient } from "./src/generated/prisma/client";

const prisma = new PrismaClient();

async function check() {
    const count = await prisma.officialNumber.count();
    console.log("Total Official Numbers:", count);
    const data = await prisma.officialNumber.findMany({ take: 5 });
    console.log("Sample Data:", data);
}

check().finally(() => prisma.$disconnect());
