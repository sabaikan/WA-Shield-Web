import { NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { entityName, phoneNumber, category } = body;

        const newNumber = await prisma.officialNumber.create({
            data: { entityName, phoneNumber, category, verified: true }
        });

        return NextResponse.json(newNumber);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
