import { PrismaClient } from "@/generated/prisma/client";
import { Shield, CheckCircle2, Building2, Search } from "lucide-react";
import Link from "next/link";

const prisma = new PrismaClient();

export default async function WhitePagesPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string }>;
}) {
    const sp = await searchParams;
    const q = sp?.q || "";

    const officialNumbers = await prisma.officialNumber.findMany({
        where: q ? {
            OR: [
                { entityName: { contains: q, mode: "insensitive" } },
                { phoneNumber: { contains: q } },
                { category: { contains: q, mode: "insensitive" } },
            ]
        } : {},
        orderBy: { entityName: "asc" }
    });

    return (
        <div className="min-h-screen bg-grid-pattern relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--color-bg-base)] to-[var(--color-bg-base)] z-0" />

            {/* Header/Nav - Same as Landing Page */}
            <header className="relative z-20 w-full px-6 py-4 flex items-center justify-between glass-panel border-x-0 border-t-0 border-b border-[var(--color-bg-panel-border)]">
                <Link href="/" className="flex items-center gap-2 cursor-pointer">
                    <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center border border-[var(--color-primary)] shadow-sm">
                        <Shield className="text-[var(--color-primary)]" size={24} />
                    </div>
                    <h1 className="text-xl font-bold tracking-wider text-[var(--color-text-main)]">
                        <span className="text-[var(--color-primary)] font-black text-xl italic tracking-tighter">WA</span>
                        <span className="text-emerald-400 font-semibold tracking-wide ml-1">SHIELD</span>
                    </h1>
                </Link>

                <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--color-text-muted)]">
                    <Link href="/" className="hover:text-[var(--color-primary)] transition-colors">Analyzer</Link>
                    <Link href="/community" className="hover:text-[var(--color-primary)] transition-colors">Pantauan Komunitas</Link>
                    <Link href="/white-pages" className="text-[var(--color-primary)] font-bold transition-colors">Nomor Resmi</Link>
                </nav>

                <Link
                    href="/"
                    className="px-4 py-2 text-sm bg-[var(--color-bg-panel)] border border-[var(--color-bg-panel-border)] rounded hover:border-[var(--color-danger)] hover:text-[var(--color-danger)] transition-all text-[var(--color-text-main)] shadow-sm font-semibold inline-block"
                >
                    Lapor Penipu
                </Link>
            </header>

            <main className="relative z-10 mx-auto max-w-7xl px-6 py-12">
                <div className="mb-12 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-600 text-xs font-mono uppercase tracking-widest mb-4 shadow-sm">
                        <span className="w-2 h-2 rounded-full bg-blue-600" />
                        Verified Intelligence Directory
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-[var(--color-text-main)]">Nomor Resmi</h1>
                    <p className="mt-4 text-lg text-[var(--color-text-muted)]">
                        Direktori nomor resmi instansi pemerintah, bank, dan e-commerce terpercaya. Jika Anda dihubungi nomor yang mengaku dari instansi di bawah ini namun nomornya berbeda, itu adalah <span className="text-[var(--color-danger)] font-bold">PENIPUAN</span>.
                    </p>
                </div>

                <div className="p-2 mb-8 glass-panel rounded-2xl border border-[var(--color-bg-panel-border)] shadow-sm">
                    <form action="/white-pages" method="GET" className="relative w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500" size={20} />
                        <input
                            type="text"
                            name="q"
                            defaultValue={q}
                            placeholder="Cari instansi, perusahaan, atau nomor telepon resmi..."
                            className="w-full pl-12 pr-4 py-4 bg-transparent text-[var(--color-text-main)] focus:outline-none rounded-xl text-lg placeholder-[var(--color-text-muted)] font-medium"
                        />
                        <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg font-bold hover:bg-[var(--color-primary-dark)] transition-colors shadow-sm">
                            Cari
                        </button>
                    </form>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {officialNumbers.map((entry: any) => (
                        <div key={entry.id} className="group relative overflow-hidden rounded-2xl glass-panel p-6 transition-all hover:border-[var(--color-primary)] hover:-translate-y-1 shadow-sm hover:shadow-md cursor-default">
                            <div className="absolute top-0 right-0 p-4 opacity-[0.03] transition-opacity group-hover:opacity-[0.08] pointer-events-none">
                                <Building2 className="h-32 w-32 text-[var(--color-primary)]" />
                            </div>

                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="h-12 w-12 rounded-xl bg-[var(--color-primary)]/10 flex items-center justify-center border border-[var(--color-primary)]/20 shadow-sm group-hover:neon-glow-primary transition-all">
                                        <CheckCircle2 className="h-6 w-6 text-[var(--color-primary)]" />
                                    </div>
                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 border border-slate-200 uppercase tracking-wide">
                                        {entry.category}
                                    </span>
                                </div>

                                <h3 className="text-2xl font-extrabold text-[var(--color-text-main)] mb-2 group-hover:text-[var(--color-primary)] transition-colors">{entry.entityName}</h3>
                                <div className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-3 mt-2 font-mono text-lg font-bold text-slate-800 border border-[var(--color-bg-panel-border)] shadow-sm">
                                    {entry.phoneNumber}
                                </div>
                            </div>
                        </div>
                    ))}
                    {officialNumbers.length === 0 && (
                        <div className="col-span-full py-16 text-center text-[var(--color-text-muted)] bg-white/50 backdrop-blur border border-slate-200 rounded-2xl">
                            Daftar nomor resmi sedang diperbarui.
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
