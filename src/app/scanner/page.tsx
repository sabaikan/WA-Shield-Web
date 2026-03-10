"use client";

import { useSearchParams } from "next/navigation";
import { Shield, ArrowLeft, Activity, Fingerprint, Network, AlertTriangle, QrCode, ShieldCheck } from "lucide-react";
import Link from "next/link";
import ResultCard from "@/components/ui/ResultCard";
import { Suspense, useEffect, useState, useRef } from "react";

function ScannerContent() {
    const searchParams = useSearchParams();
    const query = searchParams?.get("q") || "";
    const fileName = searchParams?.get("file") || "";
    const scanTypeParam = searchParams?.get("scanType") || "virus";
    const from = searchParams?.get("from") || "";

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [errorMsg, setErrorMsg] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (from === "upload") {
            const cached = sessionStorage.getItem('scanResult');
            if (cached) {
                setResult(JSON.parse(cached));
                // Do NOT remove it immediately to prevent React 18 strict mode double-invoke bugs
            } else {
                setErrorMsg(`Memori peramban telah dibersihkan. Silakan unggah ulang berkas untuk memindai.`);
            }
        } else if (query) {
            analyzeTarget(query);
        } else if (fileName) {
            setErrorMsg(`Untuk memindai berkas "${fileName}", silakan arahkan file tersebut melalui portal utama.`);
        } else {
            setErrorMsg("Tidak ada target yang diberikan.");
        }
    }, [query, fileName, from]);

    const handleScanFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        setErrorMsg("");
        setResult(null);

        const formData = new FormData();
        formData.append("file", file);
        formData.append("scanType", scanTypeParam);

        try {
            const res = await fetch("/api/scan/file", {
                method: "POST",
                body: formData
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Gagal memindai Berkas.");
            }

            const data = await res.json();
            setResult({ type: data.type, data });
            // Cache manual upload too so it persists on reload
            sessionStorage.setItem('scanResult', JSON.stringify({ type: data.type, data }));
        } catch (error: any) {
            setErrorMsg(error.message);
        } finally {
            setLoading(false);
        }
    };

    const analyzeTarget = async (target: string) => {
        setLoading(true);
        setErrorMsg("");
        try {
            const isPhoneNumber = /^[\+\d\s\-\(\)]+$/.test(target);

            if (isPhoneNumber) {
                const res = await fetch("/api/scan/number", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ number: target })
                });

                if (!res.ok) {
                    const data = await res.json();
                    throw new Error(data.error || "Gagal memindai nomor.");
                }

                const data = await res.json();
                setResult({ type: "number", data });
            } else {
                const res = await fetch("/api/scan/url", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ url: target })
                });

                if (!res.ok) {
                    const data = await res.json();
                    throw new Error(data.error || "Gagal memindai tautan.");
                }

                const data = await res.json();
                setResult({ type: "url", data });
            }
        } catch (error: any) {
            setErrorMsg(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-grid-pattern relative pb-20">
            <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg-base)] via-[var(--color-bg-base)]/90 to-[var(--color-bg-base)] z-0" />

            {/* Header/Nav */}
            <header className="relative z-20 w-full px-6 py-4 flex items-center justify-between glass-panel border-x-0 border-t-0 border-b border-[var(--color-bg-panel-border)]">
                <Link href="/" className="flex items-center gap-2 cursor-pointer group">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center transition-all bg-slate-100 group-hover:bg-slate-200">
                        <ArrowLeft className="text-[var(--color-text-muted)] group-hover:text-[var(--color-text-main)]" size={20} />
                    </div>
                    <h1 className="text-xl font-bold tracking-wider text-[var(--color-text-main)]">
                        <span className="text-[var(--color-primary)] font-black text-xl italic tracking-tighter">WA</span>
                        <span className="text-emerald-400 font-semibold tracking-wide ml-1">SHIELD</span>
                    </h1>
                </Link>
            </header>

            <main className="relative z-10 max-w-5xl mx-auto px-4 pt-12">
                <div className="mb-10">
                    <h2 className="text-3xl font-bold text-[var(--color-text-main)] mb-2 flex items-center gap-3">
                        <Activity className="text-[var(--color-primary)]" />
                        Laporan Analisis Target
                    </h2>
                    <p className="text-[var(--color-text-muted)] text-lg font-mono bg-slate-100 inline-block px-4 py-2 rounded-lg border border-[var(--color-bg-panel-border)]">
                        Target ID: <span className="text-[var(--color-text-main)]">{query || fileName}</span>
                    </p>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-[var(--color-text-muted)] animate-pulse border border-slate-200 rounded-xl bg-white/50">
                        Menyelaraskan data intelijen dari server...
                    </div>
                ) : errorMsg ? (
                    <div className="p-6 bg-red-50 border border-red-200 text-red-600 rounded-xl flex flex-col items-start gap-4 shadow-sm">
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="shrink-0 mt-1" size={20} />
                            <div>
                                <p>{errorMsg}</p>
                            </div>
                        </div>
                        {fileName && (
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium shadow-sm transition-colors text-sm"
                            >
                                Unggah Ulang Berkas Asli
                            </button>
                        )}
                    </div>
                ) : result?.type === "number" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* OSINT Heuristic Data */}
                        {result.data.osint && (
                            <ResultCard title="Analisis Nomor Spesifik (OSINT Provider)" riskLevel={result.data.osint.score > 40 ? "BAHAYA" : (result.data.osint.score > 0 ? "WARNING" : "AMAN")} score={result.data.osint.score}>
                                <div className="flex flex-col gap-3">
                                    <div className="flex justify-between border-b border-slate-200 pb-2">
                                        <span className="text-[var(--color-text-muted)]">Negara / Asal</span>
                                        <span className="text-[var(--color-text-main)] font-medium">
                                            {result.data.osint.country} (+{result.data.osint.countryCode})
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-b border-slate-200 pb-2">
                                        <span className="text-[var(--color-text-muted)]">Operator / Jaringan</span>
                                        <span className="text-[var(--color-text-main)] font-medium">
                                            {result.data.osint.operator || "Tidak Diketahui"} {result.data.osint.operatorType ? `[${result.data.osint.operatorType}]` : ""}
                                        </span>
                                    </div>
                                    {result.data.osint.notes && result.data.osint.notes.length > 0 && (
                                        <div className="mt-2 p-3 border border-yellow-200 bg-yellow-50 rounded-lg">
                                            <h5 className="text-xs font-bold text-yellow-700 mb-2 uppercase tracking-wide flex items-center gap-1.5"><AlertTriangle size={14} /> Peringatan Cerdas</h5>
                                            <ul className="list-disc pl-4 text-xs text-yellow-800 space-y-1">
                                                {result.data.osint.notes.map((note: string, idx: number) => (
                                                    <li key={idx}>{note}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </ResultCard>
                        )}

                        {/* Truecaller Data */}
                        <ResultCard title="Data Identitas (Truecaller)" riskLevel={result.data.truecaller?.spamScore > 0 ? "BAHAYA" : "AMAN"} score={result.data.truecaller?.spamScore || 0}>
                            <div className="flex flex-col gap-3">
                                {result.data.isOfficial && (
                                    <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg mb-2">
                                        <p className="text-emerald-700 font-bold text-sm flex items-center gap-2">✓ Terverifikasi: {result.data.officialDetails.entityName}</p>
                                        <p className="text-emerald-600 text-xs mt-1">Nomor Instansi / Bank Resmi</p>
                                    </div>
                                )}
                                <div className="flex justify-between border-b border-slate-200 pb-2">
                                    <span className="text-[var(--color-text-muted)]">Nama Ditemukan</span>
                                    <span className="text-[var(--color-text-main)] font-mono font-bold line-clamp-1 text-right ml-4">
                                        {result.data.truecaller?.found ? result.data.truecaller.name : "Tidak terdeteksi"}
                                    </span>
                                </div>
                                <div className="flex justify-between border-b border-slate-200 pb-2">
                                    <span className="text-[var(--color-text-muted)]">Operator</span>
                                    <span className="text-[var(--color-text-main)] font-medium">
                                        {result.data.truecaller?.found ? result.data.truecaller.carrier : "-"}
                                    </span>
                                </div>
                                <div className="flex justify-between border-b border-slate-200 pb-2">
                                    <span className="text-[var(--color-text-muted)]">Spam Score Global</span>
                                    <span className={result.data.truecaller?.spamScore > 0 ? "text-[var(--color-danger)] font-bold" : "text-emerald-600 font-bold"}>
                                        {result.data.truecaller?.found ? `${result.data.truecaller.spamScore} Reports` : "0"}
                                    </span>
                                </div>
                            </div>
                        </ResultCard>

                        {/* Community Data */}
                        <ResultCard title="Catatan Komunitas (Crowdsource)" riskLevel={result.data.community?.totalReports > 0 ? "WARNING" : "AMAN"} score={result.data.community?.totalReports > 0 ? "Tinggi" : "Rendah"}>
                            <div className="flex flex-col gap-3 text-[var(--color-text-main)]">
                                {(!result.data.community || result.data.community.totalReports === 0) ? (
                                    <p className="text-[var(--color-text-muted)] text-sm italic py-4">Belum ada user yang melaporkan nomor ini di komunitas WA-SHIELD.</p>
                                ) : (
                                    result.data.community.recentReports.map((r: any, idx: number) => (
                                        <p key={idx} className="border-l-2 border-yellow-500 pl-3 italic text-sm">
                                            "{r.description}" <br />
                                            <span className="text-xs text-[var(--color-text-muted)] mt-1 block font-medium">
                                                — Kategori: {r.category} | {r.upvotes} Upvotes
                                            </span>
                                        </p>
                                    ))
                                )}
                            </div>
                        </ResultCard>
                    </div>

                ) : result?.type === "qr_scan" ? (
                    <div className="grid grid-cols-1 gap-6">
                        <ResultCard title="Informasi QR Code Terurai" riskLevel={result.data.riskLevel} score={result.data.riskPercentage || 0}>
                            <div className="flex flex-col gap-5">
                                <div className="p-4 bg-[var(--color-bg-base)] rounded-xl border border-slate-200">
                                    <h4 className="font-bold text-[var(--color-text-main)] border-b pb-2 mb-3">Teks Tersembunyi (Decoded Value)</h4>
                                    <div className="text-[var(--color-text-main)] font-mono text-sm break-all">
                                        {result.data.decodedText}
                                    </div>
                                    <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-slate-100 text-[var(--color-text-muted)] rounded text-xs">
                                        <QrCode size={14} /> Format: Teks {result.data.isUrl ? "URL / Tautan" : "Biasa"}
                                    </div>
                                </div>

                                {result.data.isUrl && result.data.intelligence && (
                                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                                        <h4 className="font-bold text-[var(--color-text-main)] border-b pb-2 mb-3 flex items-center gap-2">
                                            <ShieldCheck size={16} className="text-[var(--color-primary)]" />
                                            Kesimpulan Keamanan Tautan
                                        </h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs text-[var(--color-text-muted)] mb-1">Skor Heuristik Pencuri Reputasi</p>
                                                <p className={`font-bold ${result.data.intelligence.staticAnalysis?.status === 'BAHAYA' ? 'text-red-600' : 'text-emerald-600'}`}>
                                                    {result.data.intelligence.staticAnalysis?.status || "AMAN"} ({result.data.intelligence.staticAnalysis?.riskPercentage || 0}%)
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-[var(--color-text-muted)] mb-1">Deteksi VirusTotal Global</p>
                                                <p className={`font-bold ${result.data.intelligence.virustotal?.found && (result.data.intelligence.virustotal.data.malicious > 0 || result.data.intelligence.virustotal.data.suspicious > 0) ? 'text-red-600' : 'text-emerald-600'}`}>
                                                    {result.data.intelligence.virustotal?.found ? `${result.data.intelligence.virustotal.data.malicious} Vendor Menyatakan Berbahaya` : "Aman / Tidak Terdeteksi"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </ResultCard>
                    </div>
                ) : result?.type === "file_scan" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <ResultCard title="Analisis Statis & YARA (Deep Scan)" riskLevel={result.data.deepScan?.riskLevel || "AMAN"} score={`${result.data.deepScan?.score || 0}`}>
                            <div className="flex flex-col gap-3">
                                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                                    <span className="text-[var(--color-text-muted)] text-sm">Target Eksekusi</span>
                                    <span className="font-mono text-sm font-bold text-[var(--color-text-main)] truncate max-w-[200px]" title={result.data.fileName || "Berkas Terunggah"}>
                                        {result.data.fileName || "Berkas.apk"}
                                    </span>
                                </div>

                                <div className="flex items-start gap-4 mt-2">
                                    <div className={`p-4 rounded-lg flex items-center justify-center ${result.data.deepScan?.riskLevel === 'BAHAYA' ? 'bg-red-100' : 'bg-[var(--color-primary)]/10'}`}>
                                        <Fingerprint size={32} className={result.data.deepScan?.riskLevel === 'BAHAYA' ? 'text-red-600' : 'text-[var(--color-primary)]'} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[var(--color-text-main)] leading-relaxed text-sm font-semibold">
                                            {result.data.deepScan?.reason || "Pemindaian Statis selesai."}
                                        </p>
                                        <div className="flex flex-col gap-1 mt-2 text-xs">
                                            {result.data.deepScan?.appName && result.data.deepScan.appName !== '-' && (
                                                <span className="text-[var(--color-text-muted)]">Aplikasi: <span className="text-[var(--color-text-main)] font-medium">{result.data.deepScan.appName}</span></span>
                                            )}
                                            {result.data.deepScan?.packageName && result.data.deepScan.packageName !== '-' && (
                                                <span className="text-[var(--color-text-muted)]">ID Paket: <span className="font-mono text-slate-700">{result.data.deepScan.packageName}</span> v{result.data.deepScan.version}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {result.data.deepScan?.detections && result.data.deepScan.detections.length > 0 && (
                                    <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                                        <h5 className="text-xs font-bold text-red-700 mb-2 uppercase tracking-wide flex items-center gap-1.5"><AlertTriangle size={14} /> Pola Ancaman Ditemukan</h5>
                                        <ul className="list-disc pl-4 text-xs text-red-800 space-y-1 font-medium">
                                            {result.data.deepScan.detections.map((det: string, idx: number) => (
                                                <li key={idx}>{det}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {result.data.deepScan?.permissions && result.data.deepScan.permissions.length > 0 && (
                                    <div className="mt-2 p-3 border border-red-200 bg-red-50 rounded-lg">
                                        <h5 className="text-xs font-bold text-red-700 mb-2 uppercase tracking-wide">Izin Akses Berbahaya (APK)</h5>
                                        <div className="flex flex-wrap gap-1.5">
                                            {result.data.deepScan.permissions.map((p: string, idx: number) => (
                                                <span key={idx} className="bg-red-100 text-red-700 border border-red-200 text-[10px] px-2 py-0.5 rounded-md font-mono">
                                                    {p}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </ResultCard>

                        <ResultCard
                            title="Analisis Anti-Virus (VirusTotal Global)"
                            riskLevel={result.data.virustotal ? (result.data.virustotal.malicious > 0 ? "BAHAYA" : "AMAN") : "AMAN"}
                            score={result.data.virustotal ? result.data.virustotal.malicious : 0}
                        >
                            <div className="flex flex-col gap-3">
                                {!result.data.virustotal ? (
                                    <div className="py-4 text-center">
                                        <p className="text-[var(--color-text-muted)] text-sm italic">
                                            File ini belum dikenali di database global (VirusTotal), sistem sedang melakukan unggah di latar belakang. Silakan cek lagi nanti.
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-2 gap-3 mb-2">
                                            <div className="bg-red-50 border border-red-200 p-3 rounded-lg text-center">
                                                <div className="text-red-700 text-2xl font-bold">{result.data.virustotal.malicious}</div>
                                                <div className="text-red-600 text-xs font-medium uppercase mt-1">Malicious</div>
                                            </div>
                                            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg text-center">
                                                <div className="text-emerald-700 text-2xl font-bold">{result.data.virustotal.safe}</div>
                                                <div className="text-emerald-600 text-xs font-medium uppercase mt-1">Harmless</div>
                                            </div>
                                            <div className="col-span-2 bg-slate-50 border border-slate-200 p-3 rounded-lg text-center flex justify-between px-6 items-center">
                                                <div className="text-slate-600 text-xs font-medium uppercase mt-1">Belum Terdeteksi:</div>
                                                <div className="text-slate-700 text-lg font-bold">{result.data.virustotal.undetected} Vendor</div>
                                            </div>
                                        </div>
                                        <div className="text-xs text-[var(--color-text-muted)] text-center mt-2 italic">
                                            Berdasarkan mesin dari <span className="font-semibold text-[var(--color-primary)]">puluhan Vendor Keamanan Antimalware Global</span>.
                                        </div>
                                    </>
                                )}
                            </div>
                        </ResultCard>
                    </div>
                ) : result?.type === "url" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Static & Heuristic Analysis */}
                        <ResultCard
                            title="Analisis Heuristik (Deteksi Statis)"
                            riskLevel={result.data.staticAnalysis?.status || "AMAN"}
                            score={result.data.staticAnalysis?.score || 0}
                        >
                            <div className="flex flex-col gap-3">
                                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between mb-2">
                                    <span className="text-[var(--color-text-muted)] text-sm">Target Domain</span>
                                    <span className="font-mono text-sm font-bold text-[var(--color-text-main)] truncate max-w-[200px]" title={result.data.staticAnalysis?.domain}>
                                        {result.data.staticAnalysis?.domain || "-"}
                                    </span>
                                </div>
                                <div className="flex justify-between border-b border-slate-200 pb-2">
                                    <span className="text-[var(--color-text-muted)]">Level Risiko Statis</span>
                                    <span className={result.data.staticAnalysis?.status === "BAHAYA" ? "text-red-600 font-bold" : result.data.staticAnalysis?.status === "WARNING" ? "text-yellow-600 font-bold" : "text-emerald-600 font-bold"}>
                                        {result.data.staticAnalysis?.status || "AMAN"}
                                    </span>
                                </div>
                                <div className="flex justify-between border-b border-slate-200 pb-2">
                                    <span className="text-[var(--color-text-muted)]">Kemungkinan Berbahaya</span>
                                    <span className="text-[var(--color-text-main)] font-medium">
                                        {result.data.staticAnalysis?.riskPercentage || 0}%
                                    </span>
                                </div>
                                {result.data.staticAnalysis?.notes && result.data.staticAnalysis.notes.length > 0 && (
                                    <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                                        <h5 className="text-xs font-bold text-red-700 mb-2 uppercase tracking-wide flex items-center gap-1.5"><AlertTriangle size={14} /> Deteksi Ancaman Lanjut</h5>
                                        <ul className="list-disc pl-4 text-xs text-red-800 space-y-1">
                                            {result.data.staticAnalysis.notes.map((note: string, idx: number) => (
                                                <li key={idx}>{note}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {result.data.staticAnalysis?.sslInfo && (
                                    <div className="mt-2 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                                        <h5 className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5"><Network size={14} className="text-emerald-600" /> Forensik Infrastruktur SSL & DNS</h5>
                                        <div className="grid grid-cols-2 gap-3 text-xs">
                                            <div><span className="text-slate-500">Penerbit Sertifikat:</span><br /><span className="font-semibold text-slate-800 truncate block max-w-full" title={result.data.staticAnalysis.sslInfo.sslDetails.issuer}>{result.data.staticAnalysis.sslInfo.sslDetails.issuer}</span></div>
                                            <div><span className="text-slate-500">Umur Pendaftaran:</span><br /><span className="font-semibold text-slate-800">{result.data.staticAnalysis.sslInfo.sslDetails.ageDays} Hari</span></div>
                                            <div><span className="text-slate-500">Proteksi DNS SPF:</span><br /><span className="font-semibold text-slate-800">{result.data.staticAnalysis.sslInfo.dnsDetails.hasSPF ? '✅ Sesuai' : '❌ Bermasalah'}</span></div>
                                        </div>
                                    </div>
                                )}

                                {result.data.staticAnalysis?.domInfo && (
                                    <div className={`mt-2 p-3 border rounded-lg ${result.data.staticAnalysis.domInfo.isCredentialHarvesting ? 'bg-red-50 border-red-200' : 'bg-yellow-50 border-yellow-200'}`}>
                                        <h5 className={`text-xs font-bold mb-2 flex items-center gap-1.5 ${result.data.staticAnalysis.domInfo.isCredentialHarvesting ? 'text-red-700' : 'text-yellow-700'}`}><Shield size={14} /> Inspeksi Struktur Halaman Dasar (DOM)</h5>
                                        <p className={`text-xs ${result.data.staticAnalysis.domInfo.isCredentialHarvesting ? 'text-red-800' : 'text-yellow-800'}`}>
                                            Peringatan! Halaman dari tautan ini mencoba mencuri data/meminta pengisian dari: <br />
                                            {result.data.staticAnalysis.domInfo.identityFieldsFound?.length > 0 && <span className="font-semibold mt-1 block">- {result.data.staticAnalysis.domInfo.identityFieldsFound.length} Input Identitas Pribadi</span>}
                                            {result.data.staticAnalysis.domInfo.financialFieldsFound?.length > 0 && <span className="font-semibold block">- {result.data.staticAnalysis.domInfo.financialFieldsFound.length} Input Transaksi Keuangan Sensitif</span>}
                                            {result.data.staticAnalysis.domInfo.intimidationFound?.length > 0 && <span className="font-semibold block">- {result.data.staticAnalysis.domInfo.intimidationFound.length} Kata-kata Psikologis / Ancaman Hukum</span>}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </ResultCard>

                        {/* Global Reputation (VirusTotal) */}
                        <ResultCard
                            title="Analisis Reputasi Global (VirusTotal)"
                            riskLevel={result.data.virustotal?.found ? (result.data.virustotal.data.malicious > 0 || result.data.virustotal.data.suspicious > 0 ? "BAHAYA" : "AMAN") : "AMAN"}
                            score={result.data.virustotal?.found ? (result.data.virustotal.data.malicious + result.data.virustotal.data.suspicious) : 0}
                        >
                            <div className="flex flex-col gap-3">
                                {!result.data.virustotal?.found ? (
                                    <div className="py-4 text-center">
                                        <p className="text-[var(--color-text-muted)] text-sm italic">
                                            Domain / URL ini belum pernah dipindai atau dilaporkan ke dalam database keamanan global (VirusTotal).
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-2 gap-3 mb-2">
                                            <div className="bg-red-50 border border-red-200 p-3 rounded-lg text-center">
                                                <div className="text-red-700 text-2xl font-bold">{result.data.virustotal.data.malicious}</div>
                                                <div className="text-red-600 text-xs font-medium uppercase mt-1">Malicious</div>
                                            </div>
                                            <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg text-center">
                                                <div className="text-yellow-700 text-2xl font-bold">{result.data.virustotal.data.suspicious}</div>
                                                <div className="text-yellow-600 text-xs font-medium uppercase mt-1">Suspicious</div>
                                            </div>
                                            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg text-center">
                                                <div className="text-emerald-700 text-2xl font-bold">{result.data.virustotal.data.harmless}</div>
                                                <div className="text-emerald-600 text-xs font-medium uppercase mt-1">Harmless</div>
                                            </div>
                                            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-center">
                                                <div className="text-slate-700 text-2xl font-bold">{result.data.virustotal.data.undetected}</div>
                                                <div className="text-slate-600 text-xs font-medium uppercase mt-1">Undetected</div>
                                            </div>
                                        </div>
                                        <div className="text-xs text-[var(--color-text-muted)] text-center mt-2 italic">
                                            Skor dari <span className="font-semibold text-[var(--color-primary)]">~90+ Vendor Keamanan Antimalware</span> (Kaspersky, Avast, Fortinet, dll).
                                        </div>
                                    </>
                                )}
                            </div>
                        </ResultCard>
                    </div>
                ) : null}

                {/* Input Tersembunyi untuk Ulangi Trigger Scanner */}
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept={searchParams.get("type") === 'qr' ? "image/*" : "*/*"} // Hanya terima gambar saat mode QR re-upload
                    onChange={handleScanFile}
                />
            </main>
        </div>
    );
}

export default function ScannerDashboard() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-grid-pattern relative pb-20 flex items-center justify-center text-slate-500">Memuat antarmuka...</div>}>
            <ScannerContent />
        </Suspense>
    );
}
