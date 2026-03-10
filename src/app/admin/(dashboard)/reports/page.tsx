import { PrismaClient } from "@/generated/prisma/client";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import ReportModerationTable from "../components/ReportModerationTable";

const prisma = new PrismaClient();

export default async function ModerationPage() {
    const session = await getSession();
    if (!session) redirect("/admin/login");

    const pendingReports = await prisma.report.findMany({
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-main)]">Data Laporan Penipuan</h1>
                    <p className="text-sm text-[var(--color-text-muted)] mt-1">Kelola data laporan warga yang telah masuk ke sistem. Anda dapat menandai sebagai Spam jika tidak relevan.</p>
                </div>
            </div>

            <div className="glass-panel overflow-hidden">
                <ReportModerationTable initialReports={pendingReports} />
            </div>
        </div>
    );
}
