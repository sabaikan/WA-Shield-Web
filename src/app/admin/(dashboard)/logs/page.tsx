import { PrismaClient } from "@/generated/prisma/client";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Activity } from "lucide-react";

const prisma = new PrismaClient();

export default async function AdminLogsPage() {
    const session = await getSession();
    if (!session || (session as any).role !== "SUPER_ADMIN") {
        redirect("/admin"); // only super admin
    }

    const logs = await prisma.systemLog.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            user: { select: { name: true, email: true } }
        },
        take: 100 // show last 100 logs
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-main)] flex items-center gap-2">
                        <Activity className="h-6 w-6 text-slate-500" /> System Logs
                    </h1>
                    <p className="text-sm text-[var(--color-text-muted)] mt-1">Catatan aktivitas sistem dan audit trail moderasi admin.</p>
                </div>
            </div>

            <div className="glass-panel overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-[var(--color-text-muted)]">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-[var(--color-bg-panel-border)]">
                            <tr>
                                <th className="px-6 py-4 font-medium">Waktu</th>
                                <th className="px-6 py-4 font-medium">Aksi</th>
                                <th className="px-6 py-4 font-medium">User</th>
                                <th className="px-6 py-4 font-medium">Target ID</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--color-bg-panel-border)]">
                            {logs.map((log: any) => (
                                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                                        {new Date(log.createdAt).toLocaleString("id-ID")}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="font-mono font-bold text-xs text-blue-700 bg-blue-100 border border-blue-200 px-2 py-1.5 rounded">
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-[var(--color-text-main)] font-medium">
                                        {log.user ? `${log.user.name} (${log.user.email})` : "System / Bot"}
                                    </td>
                                    <td className="px-6 py-4 font-mono font-medium text-xs text-slate-500">
                                        {log.targetId || "-"}
                                    </td>
                                </tr>
                            ))}
                            {logs.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-slate-400 font-medium">
                                        Belum ada catatan aktivitas.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
