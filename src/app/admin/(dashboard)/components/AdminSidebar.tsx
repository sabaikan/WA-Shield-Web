"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    ShieldAlert,
    Users,
    ListChecks,
    LogOut,
    FileCheck2
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function AdminSidebar({ user }: { user: any }) {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = "/admin/login"; // Use window focus for hard reload due to cookie delete
    };

    const navLinks = [
        { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
        { name: "Data Laporan", href: "/admin/reports", icon: ListChecks },
        { name: "Nomor Resmi", href: "/admin/official-numbers", icon: FileCheck2 },
        { name: "Manajemen User", href: "/admin/users", icon: Users, role: "SUPER_ADMIN" },
        { name: "System Logs", href: "/admin/logs", icon: ShieldAlert, role: "SUPER_ADMIN" },
    ];

    return (
        <div className="flex w-64 flex-col border-r border-[var(--color-bg-panel-border)] bg-white px-4 py-6 shadow-sm z-20">
            <div className="flex items-center gap-2 px-2 cursor-pointer" onClick={() => router.push('/')}>
                <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center border border-[var(--color-primary)] shadow-sm">
                    <ShieldAlert className="text-[var(--color-primary)]" size={24} />
                </div>
                <h1 className="text-xl font-bold tracking-wider text-[var(--color-text-main)]">
                    <span className="text-[var(--color-primary)] font-black text-xl italic tracking-tighter">WA</span>
                    <span className="text-emerald-400 font-semibold tracking-wide ml-1">SHIELD</span>
                </h1>
            </div>
            <div className="mt-4 px-2">
                <span className="text-xs text-[var(--color-text-muted)] uppercase font-semibold tracking-wider">Admin Panel</span>
            </div>

            <nav className="mt-8 flex flex-1 flex-col gap-1">
                {navLinks.map((link) => {
                    if (link.role && user.role !== link.role) return null;

                    const isActive = pathname === link.href;
                    const Icon = link.icon;

                    return (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-all ${isActive
                                ? "bg-[var(--color-primary)]/10 text-[var(--color-primary-dark)] border border-[var(--color-primary)]/20 shadow-sm"
                                : "text-[var(--color-text-muted)] hover:bg-slate-50 hover:text-[var(--color-text-main)]"
                                }`}
                        >
                            <Icon className={`h-5 w-5 ${isActive ? "text-[var(--color-primary)]" : "text-slate-400"}`} />
                            {link.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto border-t border-[var(--color-bg-panel-border)] pt-4">
                <div className="flex items-center gap-3 px-3 py-2">
                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-600 border border-slate-200">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-bold text-[var(--color-text-main)]">{user.name}</span>
                        <span className="text-xs font-medium text-[var(--color-primary)]">{user.role}</span>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-[var(--color-danger)] transition-colors hover:bg-red-50 hover:text-[var(--color-danger-dark)]"
                >
                    <LogOut className="h-5 w-5" />
                    Logout
                </button>
            </div>
        </div>
    );
}
