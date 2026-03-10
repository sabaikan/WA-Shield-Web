import { NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const limit = parseInt(searchParams.get('limit') || '50');
        const search = searchParams.get('search') || '';

        const reports = await prisma.report.findMany({
            where: {
                callerNumber: { contains: search }
            },
            take: limit,
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json(reports);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

function normalizeNumber(input: string): string {
    let cleaned = input.replace(/[^0-9]/g, '');
    if (cleaned.startsWith('08')) cleaned = '62' + cleaned.slice(1);
    else if (cleaned.startsWith('8') && cleaned.length > 8) cleaned = '62' + cleaned;
    return cleaned;
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { callerNumber, description, category } = body;

        // 1. Validasi Input
        if (!callerNumber || !description) {
            return NextResponse.json({ error: 'Data pelaporan tidak lengkap' }, { status: 400 });
        }

        const originalNumber = callerNumber.replace(/[^0-9]/g, '');
        if (originalNumber.length < 8 || originalNumber.length > 15) {
            return NextResponse.json({ error: 'Format nomor telepon tidak valid (minimal 8 angka, maksimal 15 angka)' }, { status: 400 });
        }

        // 2. Rate Limiting via IP
        const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';

        // Cek berapa laporan dari IP ini dalam 1 jam terakhir
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        const reportCountByIp = await prisma.report.count({
            where: {
                reporterIp: ip,
                createdAt: { gte: oneHourAgo }
            }
        });

        if (reportCountByIp >= 50) {
            return NextResponse.json({ error: 'Batas pelaporan tercapai. Silakan coba lagi dalam 1 jam.' }, { status: 429 });
        }

        // 3. Duplicate Merging & Upvoting
        const cleanNumber = normalizeNumber(callerNumber);
        const searchSuffix = cleanNumber.length > 5 ? cleanNumber.slice(4) : cleanNumber;

        const existingReport = await prisma.report.findFirst({
            where: {
                callerNumber: { contains: searchSuffix }
            },
            orderBy: { createdAt: 'desc' }
        });

        if (existingReport) {
            const updated = await prisma.report.update({
                where: { id: existingReport.id },
                data: { upvotes: existingReport.upvotes + 1 }
            });

            return NextResponse.json({ success: true, data: updated, isDuplicate: true });
        }

        // 4. Create New Report
        const newReport = await prisma.report.create({
            data: {
                callerNumber: originalNumber,
                description,
                category: category || 'PENIPUAN',
                reporterIp: ip,
                status: 'APPROVED'
            }
        });

        return NextResponse.json({ success: true, data: newReport, isDuplicate: false });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
