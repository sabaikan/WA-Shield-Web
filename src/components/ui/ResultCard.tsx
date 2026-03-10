import { ReactNode } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle, Info } from "lucide-react";

interface ResultCardProps {
    title: string;
    riskLevel: "AMAN" | "WARNING" | "BAHAYA";
    score?: number | string;
    children: ReactNode;
}

export default function ResultCard({ title, riskLevel, score, children }: ResultCardProps) {
    const isDanger = riskLevel === "BAHAYA";
    const isWarning = riskLevel === "WARNING";
    const isSafe = riskLevel === "AMAN";

    const colorClass = isDanger
        ? "border-[var(--color-danger)] neon-glow-danger"
        : isWarning
            ? "border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.2)]"
            : "border-[var(--color-primary-dark)] shadow-[0_0_15px_rgba(0,179,143,0.2)]";

    const textClass = isDanger ? "text-[var(--color-danger)] neon-text-danger"
        : isWarning ? "text-yellow-500"
            : "text-[var(--color-primary)]";

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`glass-panel border-l-4 rounded-xl p-5 w-full flex flex-col gap-4 ${colorClass}`}
        >
            {/* Header Kartu */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-white font-bold tracking-wide flex items-center gap-2">
                    {isDanger && <AlertTriangle size={18} className={textClass} />}
                    {isSafe && <CheckCircle size={18} className={textClass} />}
                    {isWarning && <Info size={18} className={textClass} />}
                    {title}
                </h3>
                {score !== undefined && (
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${isDanger ? "bg-red-100 text-red-700 border-red-200" : isWarning ? "bg-yellow-100 text-yellow-700 border-yellow-200" : "bg-emerald-100 text-emerald-700 border-emerald-200"}`}>
                        Skor Ancaman: {score}
                    </span>
                )}
            </div>

            {/* Konten Kartu */}
            <div className="text-gray-300 text-sm flex flex-col gap-2">
                {children}
            </div>
        </motion.div>
    );
}
