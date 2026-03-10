"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Search, ShieldAlert, FileSearch, ShieldCheck, QrCode } from "lucide-react";
import { useRouter } from "next/navigation";
import ScannerOverlay from "./ScannerOverlay";

export default function SearchPortal() {
    const [query, setQuery] = useState("");
    const [isFocused, setIsFocused] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [isScanningFile, setIsScanningFile] = useState(false);
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [scanType, setScanType] = useState<string>("virus");

    const handleScan = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!query.trim()) return;
        setIsScanning(true);
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setIsScanningFile(true);
            try {
                const formData = new FormData();
                formData.append("file", file);

                const endpoint = scanType === 'qr' ? '/api/scan/qr' : '/api/scan/file';
                const uploadSizeLimit = scanType === 'qr' ? 10 * 1024 * 1024 : 200 * 1024 * 1024; // 10MB vs 200MB

                if (file.size > uploadSizeLimit) {
                    throw new Error(`Ukuran file maksimal untuk unggahan ini adalah ${uploadSizeLimit / (1024 * 1024)} MB`);
                }

                const res = await fetch(endpoint, {
                    method: 'POST',
                    body: formData,
                });

                if (!res.ok) {
                    const error = await res.json();
                    throw new Error(error.error || 'Gagal memindai.');
                }

                const data = await res.json();
                sessionStorage.setItem('scanResult', JSON.stringify({ type: scanType === 'qr' ? 'qr_scan' : 'file_scan', data }));

                router.push(`/scanner?from=upload&file=${encodeURIComponent(file.name)}&type=${scanType}`);

            } catch (error: any) {
                alert(error.message);
                setIsScanningFile(false);
            }
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const triggerFileInput = (type: string) => {
        setScanType(type);
        setTimeout(() => fileInputRef.current?.click(), 50);
    };

    return (
        <div className="w-full max-w-3xl mx-auto mt-12 relative z-10 p-1">
            <motion.div
                className={`glass-panel rounded-2xl p-4 md:p-6 transition-all duration-300 ${isFocused ? 'neon-glow-primary border-[var(--color-primary)]' : 'border-[var(--color-bg-panel-border)]'}`}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.6 }}
            >
                <form onSubmit={handleScan} className="relative flex items-center bg-[var(--color-bg-base)] rounded-xl border-2 border-[var(--color-bg-panel-border)] focus-within:border-[var(--color-primary)] transition-colors overflow-hidden h-16 sm:h-20">
                    <div className="pl-4 pr-2 text-primary flex-shrink-0">
                        <Search size={24} className={isFocused ? "text-[var(--color-primary)] neon-text-primary" : "text-gray-500"} />
                    </div>
                    <input
                        type="text"
                        placeholder="Masukkan URL, No Telp (08xxx) atau Hash..."
                        className="w-full h-full py-2 px-2 bg-transparent text-[var(--color-text-main)] outline-none placeholder:text-[var(--color-text-muted)] text-lg sm:text-xl font-mono"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                    />

                    <button type="submit" className="group h-full px-6 bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)] text-[var(--color-primary)] hover:text-white font-bold transition-all duration-300 uppercase tracking-widest text-sm sm:text-base flex items-center justify-center gap-2 flex-shrink-0 border-l border-[var(--color-primary)]/30 hover:border-[var(--color-primary)] backdrop-blur-sm shadow-[0_0_15px_rgba(var(--color-primary-rgb),0.1)] hover:shadow-[0_0_25px_rgba(var(--color-primary-rgb),0.4)]">
                        Scan
                        <ShieldCheck size={20} className="hidden sm:inline-block transition-transform duration-300 group-hover:scale-110" />
                    </button>

                    <button
                        type="button"
                        onClick={() => triggerFileInput('qr')}
                        className="h-full px-4 bg-slate-800 hover:bg-slate-900 text-white font-bold transition-colors flex items-center justify-center gap-2 flex-shrink-0"
                        title="Scan QR Code"
                    >
                        <QrCode size={20} />
                    </button>
                </form>

                <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-400">
                    <p className="flex items-center gap-2">
                        <ShieldAlert size={16} className="text-[var(--color-danger)]" />
                        <span>Mendukung deteksi YARA, APK Dropper, Link Phishing, & Nomor Penipu</span>
                    </p>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => triggerFileInput('virus')}
                            className="px-4 py-2 border border-[var(--color-bg-panel-border)] rounded-lg hover:border-red-400 hover:bg-red-50 hover:text-red-600 transition-colors flex items-center gap-2 bg-[var(--color-bg-panel)] text-[var(--color-text-main)] w-full sm:w-auto shadow-sm"
                        >
                            <FileSearch size={18} />
                            <span className="font-semibold text-sm">Cek Berkas</span>
                        </button>
                    </div>

                    {/* Input Tersembunyi */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept={scanType === 'qr' ? "image/*" : "*/*"} // Hanya terima gambar saat mode QR
                        onChange={handleFileSelect}
                    />
                </div>
            </motion.div>

            {/* Simulasi Progress Bar Animasi untuk Teks & File */}
            <ScannerOverlay
                isVisible={isScanning || isScanningFile}
                onComplete={() => {
                    // Hanya handle teks URL, karena file di-handle redirect asinkron via handleFileSelect
                    if (isScanning) {
                        setIsScanning(false);
                        router.push(`/scanner?q=${encodeURIComponent(query)}`);
                    }
                }}
            />
        </div>
    );
}
