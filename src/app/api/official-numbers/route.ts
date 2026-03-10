import { NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const search = searchParams.get('search') || '';
        const categoryFilter = searchParams.get('category') || '';

        const dbQuery: any = {
            where: {
                verified: true
            },
            orderBy: { entityName: 'asc' }
        };

        if (search) {
            dbQuery.where.OR = [
                { entityName: { contains: search, mode: 'insensitive' } },
                { phoneNumber: { contains: search } }
            ];
        }

        if (categoryFilter) {
            dbQuery.where.category = categoryFilter;
        }

        const officials = await prisma.officialNumber.findMany(dbQuery);

        return NextResponse.json(officials);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
