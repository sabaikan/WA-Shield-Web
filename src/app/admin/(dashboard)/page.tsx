import { PrismaClient } from "@/generated/prisma/client";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
    BarChart3,
    ShieldAlert,
    Users,
    ActivitySquare,
    FileCheck2,
    AlertTriangle
} from "lucide-react";
import DashboardChart from "./components/DashboardChart";

const prisma = new PrismaClient();

export default async function AdminDashboardPage() {
    const session = await getSession();
    if (!session) redirect("/admin/login");

    // Fetch Stats
    const [totalReports, spamReports, approvedReports, totalUsers] = await Promise.all([
        prisma.report.count(),
        prisma.report.count({ where: { status: "REJECTED" } }),
        prisma.report.count({ where: { status: "APPROVED" } }),
        prisma.user.count(),
    ]);

    // Aggregate Reports for Chart (Simple group by month)
    // Since Prisma SQLite/Postgres grouping by month can be tricky without raw query,
    // we'll fetch all reports and group them inJS for simplicity given the scope.
    // In production with huge data, use raw query.
    const allReports = await prisma.report.findMany({
        select: { createdAt: true },
        orderBy: { createdAt: "asc" }
    });

    const monthlyData: Record<string, number> = {};
    allReports.forEach(report => {
        const month = report.createdAt.toLocaleString('default', { month: 'short', year: 'numeric' });
        monthlyData[month] = (monthlyData[month] || 0) + 1;
    });

    const chartData = Object.keys(monthlyData).map(key => ({
        name: key,
        reports: monthlyData[key]
    }));

    // Fallback data if empty
    if (chartData.length === 0) {
        chartData.push({ name: new Date().toLocaleString('default', { month: 'short', year: 'numeric' }), reports: 0 });
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-main)]">Dashboard Overview</h1>
                <p className="text-sm text-[var(--color-text-muted)]">Welcome back, {(session as any).name}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* Stat Cards */}
                <div className="glass-panel rounded-xl p-6 transition-all hover:-translate-y-1 hover:shadow-md">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Total Laporan</h3>
                        <ActivitySquare className="h-5 w-5 text-slate-400" />
                    </div>
                    <p className="mt-2 text-3xl font-extrabold text-[var(--color-text-main)]">{totalReports}</p>
                </div>

                <div className="glass-panel rounded-xl p-6 border-b-4 border-b-red-500 transition-all hover:-translate-y-1 hover:shadow-md">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-red-600 uppercase tracking-wider">Laporan Spam (Ditolak)</h3>
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                    </div>
                    <p className="mt-2 text-3xl font-extrabold text-slate-800">{spamReports}</p>
                </div>

                <div className="glass-panel rounded-xl p-6 border-b-4 border-b-[var(--color-primary)] transition-all hover:-translate-y-1 hover:shadow-md">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-[var(--color-primary-dark)] uppercase tracking-wider">Laporan Disetujui</h3>
                        <FileCheck2 className="h-5 w-5 text-[var(--color-primary)]" />
                    </div>
                    <p className="mt-2 text-3xl font-extrabold text-slate-800">{approvedReports}</p>
                </div>

                <div className="glass-panel rounded-xl p-6 transition-all hover:-translate-y-1 hover:shadow-md">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Total Admin</h3>
                        <Users className="h-5 w-5 text-slate-400" />
                    </div>
                    <p className="mt-2 text-3xl font-extrabold text-[var(--color-text-main)]">{totalUsers}</p>
                </div>
            </div>

            <div className="glass-panel rounded-xl p-6">
                <div className="flex items-center justify-between mb-6 border-b border-[var(--color-bg-panel-border)] pb-4">
                    <h2 className="text-lg font-extrabold text-[var(--color-text-main)]">Tren Laporan Penipuan</h2>
                    <BarChart3 className="h-5 w-5 text-slate-400" />
                </div>
                <div className="h-[400px]">
                    <DashboardChart data={chartData} />
                </div>
            </div>
        </div>
    );
}
