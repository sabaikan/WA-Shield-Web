import { NextResponse } from 'next/server';
import { cekLink } from '@/lib/scanner/virustotal';
import { analyzeLink } from '@/lib/scanner/link';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { url } = body;

        if (!url) {
            return NextResponse.json({ error: 'URL tidak diberikan' }, { status: 400 });
        }

        const staticAnalysis = await analyzeLink(url);
        const vtResult = await cekLink(url);

        return NextResponse.json({
            target: url,
            staticAnalysis,
            virustotal: vtResult
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
