import { NextResponse } from 'next/server';
import os from 'os';
import path from 'path';
import fs from 'fs/promises';
import { deepScan } from '@/lib/scanner/file-deepscan';
import { cekFile } from '@/lib/scanner/virustotal';

export async function POST(req: Request) {
    let tmpPath = '';

    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'Tidak ada file yang diunggah' }, { status: 400 });
        }

        // Batasi ukuran file hingga 200MB
        const MAX_FILE_SIZE = 200 * 1024 * 1024;
        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json({ error: 'Ukuran file maksimal adalah 200MB untuk mencegah timeout server.' }, { status: 400 });
        }

        // Tulis file ke temporary storage backend agar bisa dibaca AdmZip dan Apkkit
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const safeFileName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '');
        const randomId = Math.random().toString(36).substring(7);
        tmpPath = path.join(os.tmpdir(), `washield_${randomId}_${safeFileName}`);

        await fs.writeFile(tmpPath, buffer);

        // 1. Lakukan Local Deep Scan (YARA, Heuristik APK, Magic Bytes)
        const deepScanResult = await deepScan(tmpPath, file.name);

        // 2. Lakukan Pengecekan via Cloud VirusTotal
        const vtResult = await cekFile(buffer, file.name);

        // Analisis kalkulasi akhir
        let finalRisk = deepScanResult.riskLevel || 'AMAN';
        let vtSafeScore = 0;
        let vtMaliciousScore = 0;
        let vtUndetected = 0;

        if (vtResult?.found && vtResult?.data?.last_analysis_stats) {
            const stats = vtResult.data.last_analysis_stats;
            vtSafeScore = stats.harmless + stats.undetected;
            vtMaliciousScore = stats.malicious + stats.suspicious;
            vtUndetected = stats.undetected;

            if (vtMaliciousScore > 0) {
                finalRisk = 'BAHAYA';
            } else if (stats.suspicious > 0 && finalRisk !== 'BAHAYA') {
                finalRisk = 'WARNING';
            }
        }

        // Hitung total nilai ancaman
        const totalThreatPercentage = Math.max(
            deepScanResult.riskPercentage || 0,
            vtMaliciousScore > 0 ? 100 : (vtSafeScore > 0 ? 0 : 0)
        );

        return NextResponse.json({
            success: true,
            type: 'file_scan',
            riskLevel: finalRisk,
            riskPercentage: totalThreatPercentage,
            deepScan: deepScanResult,
            virustotal: vtResult?.found ? {
                malicious: vtMaliciousScore,
                safe: vtSafeScore,
                undetected: vtUndetected
            } : null,
            fileName: file.name,
            fileSize: file.size
        });

    } catch (error: any) {
        console.error('File Scan API Error:', error);
        return NextResponse.json({ error: error.message || 'Terjadi kesalahan sistem saat memindai file.' }, { status: 500 });
    } finally {
        // Pembersihan: Hapus file dari OS temporary directory
        if (tmpPath) {
            try {
                await fs.unlink(tmpPath);
            } catch (cleanupError) {
                console.error('Failed to cleanup temp file:', cleanupError);
            }
        }
    }
}
