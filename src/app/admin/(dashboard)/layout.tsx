import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminSidebar from "./components/AdminSidebar";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getSession();

    if (!session) {
        redirect("/admin/login");
    }

    return (
        <div className="flex h-screen bg-[var(--color-bg-base)] text-[var(--color-text-main)] overflow-hidden font-sans">
            <AdminSidebar user={session as any} />
            <div className="flex-1 flex flex-col overflow-hidden">
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[var(--color-bg-base)] p-6 md:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
