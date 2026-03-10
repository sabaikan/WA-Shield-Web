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
        const { nomor, alasan } = body;

        if (!nomor || !alasan) {
            return NextResponse.json({ error: 'Nomor dan alasan wajib diisi' }, { status: 400 });
        }

        // Simpan nomor dalam format asli (08...), normalisasi hanya untuk cari duplikat
        const originalNumber = nomor.replace(/[^0-9]/g, '');
        const cleanNumber = normalizeNumber(nomor);
        const searchSuffix = cleanNumber.length > 5 ? cleanNumber.slice(4) : cleanNumber;

        // Check if a report for this number already exists
        const existingReport = await prisma.report.findFirst({
            where: {
                callerNumber: { contains: searchSuffix }
            },
            orderBy: { createdAt: 'desc' }
        });

        if (existingReport) {
            // Increment upvotes on the existing report
            const updated = await prisma.report.update({
                where: { id: existingReport.id },
                data: { upvotes: existingReport.upvotes + 1 }
            });

            return NextResponse.json({
                status: 'UPDATED',
                number: cleanNumber,
                count: updated.upvotes
            });
        } else {
            // Create a new report with PENDING status
            const newReport = await prisma.report.create({
                data: {
                    callerNumber: originalNumber,
                    description: alasan,
                    category: 'PENIPUAN',
                    reporterIp: 'wa-bot',
                    status: 'APPROVED'
                }
            });

            return NextResponse.json({
                status: 'CREATED',
                number: cleanNumber,
                id: newReport.id
            });
        }
    } catch (error: any) {
        console.error('Bot API reports error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
