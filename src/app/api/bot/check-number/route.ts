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
        const { nomor } = body;

        if (!nomor) {
            return NextResponse.json({ error: 'Nomor tidak diberikan' }, { status: 400 });
        }

        const cleanNumber = normalizeNumber(nomor);
        const searchSuffix = cleanNumber.length > 5 ? cleanNumber.slice(4) : cleanNumber;

        // 1. Check OfficialNumber (whitelist)
        const officialMatch = await prisma.officialNumber.findFirst({
            where: {
                OR: [
                    { phoneNumber: cleanNumber },
                    { phoneNumber: '+' + cleanNumber },
                    { phoneNumber: { contains: searchSuffix } }
                ]
            }
        });

        if (officialMatch) {
            return NextResponse.json({
                status: 'VERIFIED',
                number: cleanNumber,
                name: officialMatch.entityName,
                category: officialMatch.category
            });
        }

        // 2. Check community reports
        const communityReports = await prisma.report.findMany({
            where: {
                callerNumber: { contains: searchSuffix },
                status: 'APPROVED'
            },
            orderBy: { createdAt: 'desc' },
            take: 5
        });

        if (communityReports.length > 0) {
            const totalUpvotes = communityReports.reduce((sum: number, r: any) => sum + r.upvotes, 0);
            return NextResponse.json({
                status: 'DANGEROUS',
                number: cleanNumber,
                tag: communityReports[0].category,
                reportCount: communityReports.length,
                totalUpvotes,
                recentReports: communityReports.map((r: any) => ({
                    category: r.category,
                    description: r.description,
                    upvotes: r.upvotes,
                    createdAt: r.createdAt
                }))
            });
        }

        // 3. Unknown
        return NextResponse.json({
            status: 'UNKNOWN',
            number: cleanNumber
        });
    } catch (error: any) {
        console.error('Bot API check-number error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
