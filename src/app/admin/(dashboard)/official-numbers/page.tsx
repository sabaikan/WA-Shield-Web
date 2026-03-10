import { PrismaClient } from "@/generated/prisma/client";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import OfficialNumbersTable from "../components/OfficialNumbersTable";

const prisma = new PrismaClient();

export default async function OfficialNumbersPage() {
    const session = await getSession();
    if (!session) redirect("/admin/login");

    const officialNumbers = await prisma.officialNumber.findMany({
        orderBy: { entityName: "asc" },
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-main)]">Manajemen Nomor Resmi</h1>
                    <p className="text-sm text-[var(--color-text-muted)] mt-1">Kelola daftar nomor instansi resmi yang tampil di White Pages.</p>
                </div>
            </div>

            <div className="glass-panel overflow-hidden">
                <OfficialNumbersTable initialData={officialNumbers} />
            </div>
        </div>
    );
}
