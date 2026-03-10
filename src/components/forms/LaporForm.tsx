"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, AlertTriangle, Check } from "lucide-react";

interface ReportFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function LaporForm({ isOpen, onClose, onSuccess }: ReportFormProps) {
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const [formData, setFormData] = useState({
        callerNumber: "",
        category: "PENIPUAN",
        description: ""
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg("");
        setSuccessMsg("");

        try {
            const res = await fetch("/api/reports", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Gagal mengirim laporan. Coba lagi.");
            }

            const data = await res.json();

            // Bersihkan form
            setFormData({ callerNumber: "", category: "PENIPUAN", description: "" });

            if (data.isDuplicate) {
                setSuccessMsg("Nomor ini sudah dilaporkan sebelumnya. Laporan dicatat sebagai (Upvote).");
            } else {
                setSuccessMsg("Laporan berhasil disiarkan ke publik.");
            }

            // Tutup form langsung
            onSuccess(); // Triger re-fetch di parent component
            onClose();

            // Hilangkan toast global setelah 3 detik
            setTimeout(() => {
                setSuccessMsg("");
            }, 3000);

        } catch (error: any) {
            setErrorMsg(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm"
                            onClick={onClose}
                        />

                        {/* Modal Box */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="fixed z-50 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg p-1"
                        >
                            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
                                <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
                                    <h3 className="font-bold text-lg text-[var(--color-text-main)] flex items-center gap-2">
                                        <AlertTriangle className="text-[var(--color-danger)]" size={20} />
                                        Lapor Nomor Penipu
                                    </h3>
                                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 bg-white rounded-md border border-slate-200">
                                        <X size={18} />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
                                    {errorMsg && (
                                        <div className="p-3 bg-red-50 text-red-600 border border-red-200 font-medium text-sm rounded-lg">
                                            {errorMsg}
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">Nomor Handphone Target</label>
                                        <input
                                            type="tel"
                                            required
                                            placeholder="Contoh: 08123456789"
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-[var(--color-danger)] text-[var(--color-text-main)] font-mono font-medium"
                                            value={formData.callerNumber}
                                            onChange={e => setFormData({ ...formData, callerNumber: e.target.value })}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">Kategori Ancaman</label>
                                        <select
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-[var(--color-danger)] text-[var(--color-text-main)]"
                                            value={formData.category}
                                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                                        >
                                            <option value="PENIPUAN">Penipuan Transfer/Olshop</option>
                                            <option value="SPAM">Spam (Chat / Telepon Promosi)</option>
                                            <option value="JUDI_ONLINE">Judi Online / Slot</option>
                                            <option value="PHISHING">Phishing / Undian Palsu</option>
                                            <option value="LAINNYA">Hal Lain / Ancaman Lainnya</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">Deskripsi / Kronologi Singkat</label>
                                        <textarea
                                            required
                                            placeholder="Ceritakan secara detail bagaimana pelaku mencoba mengelabui Anda..."
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-[var(--color-danger)] text-[var(--color-text-main)] resize-none h-28 text-sm"
                                            value={formData.description}
                                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                                        />
                                    </div>

                                    <button
                                        disabled={loading}
                                        type="submit"
                                        className="w-full py-3.5 bg-[var(--color-danger)] hover:bg-[var(--color-danger-dark)] disabled:opacity-50 text-white font-bold rounded-lg mt-2 flex justify-center items-center gap-2 transition-colors shadow-sm"
                                    >
                                        {loading ? <span className="animate-pulse">Menyiarkan Peringatan...</span> : <>Siarkan Peringatan Ini <Send size={18} /></>}
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Global Toast at Top Right that stays even if Modal is closed */}
            {mounted && createPortal(
                <AnimatePresence>
                    {successMsg && (
                        <motion.div
                            initial={{ opacity: 0, x: 50, y: -20 }}
                            animate={{ opacity: 1, x: 0, y: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="fixed top-6 right-6 z-[9999] p-4 bg-green-500 text-white font-medium text-sm rounded-xl shadow-lg flex items-center gap-3 border border-green-400"
                        >
                            <div className="bg-white/20 p-1 rounded-full">
                                <Check className="h-5 w-5" />
                            </div>
                            <span className="pr-4">{successMsg}</span>
                            <button onClick={() => setSuccessMsg("")} className="absolute top-2 right-2 text-white/70 hover:text-white">
                                <X className="h-4 w-4" />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </>
    );
}
