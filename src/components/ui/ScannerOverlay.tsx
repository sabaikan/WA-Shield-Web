"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, Cpu, Fingerprint, SearchCheck } from "lucide-react";

import { createPortal } from "react-dom";

interface ScannerOverlayProps {
    isVisible: boolean;
    onComplete: () => void;
}

export default function ScannerOverlay({ isVisible, onComplete }: ScannerOverlayProps) {
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState("Inisialisasi Mesin Intelijen...");
    const [icon, setIcon] = useState(<ShieldAlert size={40} className="text-[var(--color-primary)] animate-pulse" />);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!isVisible) {
            setProgress(0);
            return;
        }

        const stages = [
            { p: 15, msg: "Menghubungkan ke Node Keamanan...", icn: <NetworkIcon /> },
            { p: 35, msg: "Mengekstrak Metadata Target...", icn: <SearchCheck size={40} className="text-blue-500 animate-bounce" /> },
            { p: 60, msg: "Memecah Magic Bytes & YARA Rules...", icn: <Fingerprint size={40} className="text-purple-500 animate-pulse" /> },
            { p: 85, msg: "Error Level Analysis (ELA) berjalan...", icn: <Cpu size={40} className="text-orange-500 animate-spin-slow" /> },
            { p: 100, msg: "Kompilasi Laporan Forensik Selesai.", icn: <ShieldAlert size={40} className="text-emerald-500" /> }
        ];

        let currentStage = 0;

        const interval = setInterval(() => {
            setProgress((prev) => {
                const nextVal = prev + Math.floor(Math.random() * 5) + 1; // Increment random 1-5%

                if (currentStage < stages.length && nextVal >= stages[currentStage].p) {
                    setStatus(stages[currentStage].msg);
                    setIcon(stages[currentStage].icn);
                    currentStage++;
                }

                if (nextVal >= 100) {
                    clearInterval(interval);
                    setTimeout(onComplete, 500); // Beri jeda 0.5 detik sebelum redirect
                    return 100;
                }
                return nextVal;
            });
        }, 150);

        return () => clearInterval(interval);
    }, [isVisible, onComplete]);

    if (!mounted) return null;

    return createPortal(
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-6"
                >
                    <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 flex flex-col items-center text-center">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 shadow-inner border border-slate-100">
                            {icon}
                        </div>

                        <h3 className="text-2xl font-bold text-[var(--color-text-main)] mb-2">Menganalisis Target</h3>
                        <p className="text-[var(--color-text-muted)] text-sm font-mono h-6 mb-8">{status}</p>

                        <div className="w-full bg-slate-100 rounded-full h-3 mb-2 overflow-hidden border border-slate-200">
                            <motion.div
                                className="h-full bg-[var(--color-primary)] relative"
                                style={{ width: `${progress}%` }}
                                transition={{ type: "tween", ease: "linear", duration: 0.2 }}
                            >
                                <div className="absolute top-0 right-0 bottom-0 left-0 bg-white/20 animate-pulse"></div>
                            </motion.div>
                        </div>
                        <div className="w-full flex justify-between text-xs font-bold text-slate-400">
                            <span>0%</span>
                            <span className="text-[var(--color-primary-dark)]">{progress}%</span>
                            <span>100%</span>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
}

function NetworkIcon() {
    return (
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-500 animate-pulse">
            <rect x="16" y="16" width="6" height="6" rx="1"></rect>
            <rect x="2" y="16" width="6" height="6" rx="1"></rect>
            <rect x="9" y="2" width="6" height="6" rx="1"></rect>
            <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"></path>
            <path d="M12 12V8"></path>
        </svg>
    )
}
