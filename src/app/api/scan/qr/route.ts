import { NextResponse } from 'next/server';
import { scanQRCode } from '@/lib/scanner/qrscanner';
import { analyzeLink } from '@/lib/scanner/link';
import { cekLink } from '@/lib/scanner/virustotal';

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'Tidak ada gambar QR yang diunggah' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // 1. Ekstrak teks dari Gambar menggunakan Anti-Quishing Multi-Pass Scanner
        const decodedText = await scanQRCode(buffer);

        if (!decodedText) {
            return NextResponse.json({ error: 'Tidak dapat menemukan atau membaca QR Code dalam gambar ini.' }, { status: 400 });
        }

        const isUrl = /^(https?:\/\/|[a-zA-Z0-9-]+\.[a-zA-Z]{2,})/.test(decodedText.trim());

        // Default Analysis Set
        let intelligence = null;
        let riskLevel = 'AMAN';
        let riskPercentage = 0;

        // 2. Jika isi teks adalah URL, otomatis lemparkan ke Heuristic dan VirusTotal
        if (isUrl) {
            let scanUrl = decodedText.trim();
            if (!scanUrl.startsWith("http")) scanUrl = "http://" + scanUrl;

            const [staticRes, vtRes] = await Promise.all([
                analyzeLink(scanUrl),
                cekLink(scanUrl)
            ]);

            intelligence = {
                staticAnalysis: staticRes,
                virustotal: vtRes
            };

            if (staticRes.status === 'BAHAYA' || (vtRes?.found && (vtRes.data.malicious > 0))) {
                riskLevel = 'BAHAYA';
                riskPercentage = 100;
            } else if (staticRes.status === 'WARNING' || (vtRes?.found && vtRes.data.suspicious > 0)) {
                riskLevel = 'WARNING';
                riskPercentage = 50;
            }
        }

        return NextResponse.json({
            success: true,
            type: 'qr_scan',
            isUrl,
            decodedText,
            riskLevel,
            riskPercentage,
            intelligence
        });

    } catch (error: any) {
        console.error('QR Scan API Error:', error);
        return NextResponse.json({ error: error.message || 'Gagal memindai gambar.' }, { status: 500 });
    }
}
