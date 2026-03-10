import { NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

function normalizeNumber(input: string): string {
    let cleaned = input.replace(/[^0-9]/g, '');
    if (cleaned.startsWith('08')) cleaned = '62' + cleaned.slice(1);
    else if (cleaned.startsWith('8') && cleaned.length > 8) cleaned = '62' + cleaned;
    return cleaned;
}

export async function POST(req: Request) {
    try {
        // Authenticate
        const secret = req.headers.get('x-bot-secret');
        if (!secret || secret !== process.env.BOT_API_SECRET) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { nomor, nama } = body;

        if (!nomor || !nama) {
            return NextResponse.json({ error: 'Nomor dan nama wajib diisi' }, { status: 400 });
        }

        const cleanNumber = normalizeNumber(nomor);

        // Upsert: update if exists, create if not
        const existing = await prisma.officialNumber.findFirst({
            where: { phoneNumber: cleanNumber }
        });

        if (existing) {
            const updated = await prisma.officialNumber.update({
                where: { id: existing.id },
                data: { entityName: nama }
            });

            return NextResponse.json({
                status: 'UPDATED',
                number: cleanNumber,
                name: updated.entityName
            });
        } else {
            const created = await prisma.officialNumber.create({
                data: {
                    phoneNumber: cleanNumber,
                    entityName: nama,
                    category: 'OTHER',
                    verified: true
                }
            });

            return NextResponse.json({
                status: 'CREATED',
                number: cleanNumber,
                name: created.entityName
            });
        }
    } catch (error: any) {
        console.error('Bot API whitelist error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
