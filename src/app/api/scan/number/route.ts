import { NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma/client';
import { checkOsintProfile } from '@/lib/scanner/osint';
const { cariNomor } = require('@/lib/scanner/truecaller');

const prisma = new PrismaClient();

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { number } = body;

        if (!number) {
            return NextResponse.json({ error: 'Nomer target tidak diberikan' }, { status: 400 });
        }

        // 1. Eksekusi Pencarian Identitas via Truecaller
        const tcResult = await cariNomor(number);

        // Standardisasi format untuk keperluan query lokal
        let cleanNumber = number.replace(/[^0-9]/g, '');
        if (cleanNumber.startsWith('08')) {
            cleanNumber = '62' + cleanNumber.slice(1);
        } else if (!cleanNumber.startsWith('62') && cleanNumber.length > 8) {
            cleanNumber = '62' + cleanNumber;
        }

        const localSearchTerm = cleanNumber.startsWith('62') ? '0' + cleanNumber.slice(2) : cleanNumber;

        // 2. OSINT Heuristic Scanning
        const osintProfile = checkOsintProfile(cleanNumber);

        // 3. Kroscek terhadap Direktori White Pages (Nomor Instansi Resmi)
        const officialMatch = await prisma.officialNumber.findFirst({
            where: {
                OR: [
                    { phoneNumber: cleanNumber },
                    { phoneNumber: localSearchTerm },
                    { phoneNumber: '+' + cleanNumber }
                ]
            }
        });

        // 4. Menghimpun Riwayat Catatan Kriminal dari Komunitas
        const communityReports = await prisma.report.findMany({
            where: {
                callerNumber: {
                    contains: cleanNumber.length > 5 ? cleanNumber.slice(4) : cleanNumber
                }
            },
            orderBy: {
                createdAt: 'desc'
            },
            take: 5
        });

        const totalUpvotes = communityReports.reduce((sum: number, report: any) => sum + report.upvotes, 0);

        return NextResponse.json({
            target: number,
            isOfficial: !!officialMatch,
            officialDetails: officialMatch || null,
            osint: osintProfile,
            truecaller: tcResult,
            community: {
                totalReports: communityReports.length,
                totalUpvotes: totalUpvotes,
                recentReports: communityReports
            }
        });
    } catch (error: any) {
        console.error("Kesalahan API Scan Number:", error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
