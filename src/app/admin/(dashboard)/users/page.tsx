import { PrismaClient } from "@/generated/prisma/client";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { UserCog } from "lucide-react";
import UsersTable from "../components/UsersTable";

const prisma = new PrismaClient();

export default async function AdminUsersPage() {
    const session = await getSession();
    if (!session || (session as any).role !== "SUPER_ADMIN") {
        redirect("/admin"); // only super admin can manage users
    }

    const users = await prisma.user.findMany({
        orderBy: { createdAt: "desc" }
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-main)] flex items-center gap-2">
                        <UserCog className="h-6 w-6 text-blue-600" /> Manajemen User
                    </h1>
                    <p className="text-sm text-[var(--color-text-muted)] mt-1">Kelola akses admin dan moderator sistem WA Shield.</p>
                </div>
            </div>

            <div className="glass-panel overflow-hidden">
                <UsersTable initialUsers={users} />
            </div>
        </div>
    );
}
