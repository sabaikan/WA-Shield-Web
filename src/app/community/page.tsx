import { PrismaClient } from "@/generated/prisma/client";
import { Shield, AlertTriangle, Search } from "lucide-react";
import Link from "next/link";

const prisma = new PrismaClient();

export default async function CommunityWatchPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string }>;
}) {
    const sp = await searchParams;
    const q = sp?.q || "";

    // Hanya ambil laporan yang sudah di-approve
    const reports = await prisma.report.findMany({
        where: {
            status: "APPROVED",
            ...(q ? {
                OR: [
                    { callerNumber: { contains: q } },
                    { description: { contains: q, mode: "insensitive" } },
                    { category: { contains: q, mode: "insensitive" } },
                ]
            } : {})
        },
        orderBy: { createdAt: "desc" }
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
                    <Link href="/community" className="text-[var(--color-primary)] font-bold transition-colors">Pantauan Komunitas</Link>
                    <Link href="/white-pages" className="hover:text-[var(--color-primary)] transition-colors">Nomor Resmi</Link>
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
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[var(--color-danger)] text-xs font-mono uppercase tracking-widest mb-4 shadow-sm">
                        <span className="w-2 h-2 rounded-full bg-[var(--color-danger)] animate-pulse" />
                        Global Threat Database
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-[var(--color-text-main)]">Pantauan Komunitas</h1>
                    <p className="mt-4 text-lg text-[var(--color-text-muted)]">
                        Daftar nomor terindikasi penipuan hasil laporan masyarakat yang telah diverifikasi oleh tim internal WA Shield. Waspadai nomor-nomor di bawah ini.
                    </p>
                </div>

                <div className="rounded-2xl glass-panel shadow-sm overflow-hidden border border-[var(--color-bg-panel-border)] relative">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-danger)]/5 rounded-full blur-3xl -z-10" />

                    <div className="p-6 border-b border-[var(--color-bg-panel-border)] flex justify-between items-center flex-col md:flex-row gap-4">
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <AlertTriangle className="h-5 w-5 text-[var(--color-danger)]" />
                            <h2 className="text-lg font-bold text-[var(--color-text-main)]">Daftar Hitam Nomor Penipu</h2>
                        </div>

                        <form action="/community" method="GET" className="w-full md:w-96 flex items-center relative">
                            <Search className="absolute left-3 text-[var(--color-text-muted)]" size={18} />
                            <input
                                type="text"
                                name="q"
                                defaultValue={q}
                                placeholder="Cari nomor, deskripsi atau kategori..."
                                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-[var(--color-bg-panel-border)] rounded-lg text-sm text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-danger)]/50 focus:border-[var(--color-danger)] transition-all"
                            />
                        </form>

                        <div className="hidden lg:block text-sm text-[var(--color-text-muted)] bg-[var(--color-bg-base)] px-4 py-2 rounded-lg border border-[var(--color-bg-panel-border)] whitespace-nowrap shadow-sm font-medium">
                            Total {reports.length} entri
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 divide-y md:divide-y-0 md:divide-x lg:divide-x divide-[var(--color-bg-panel-border)] border-b border-[var(--color-bg-panel-border)] child-border-b">
                        {reports.map((report: any) => (
                            <div key={report.id} className="p-6 hover:bg-slate-50 transition-colors border-b border-[var(--color-bg-panel-border)] group">
                                <div className="flex justify-between items-start mb-4">
                                    <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-[var(--color-danger)] border border-red-200 shadow-sm group-hover:neon-glow-danger transition-all">
                                        {report.category}
                                    </span>
                                    <span className="text-xs text-[var(--color-text-muted)] font-medium bg-white px-2 py-1 rounded shadow-sm border border-slate-200">
                                        {new Date(report.createdAt).toLocaleDateString("id-ID")}
                                    </span>
                                </div>
                                <h3 className="text-2xl font-bold font-mono tracking-wider text-[var(--color-text-main)] mb-3">{report.callerNumber}</h3>
                                <p className="text-sm text-[var(--color-text-muted)] line-clamp-3 leading-relaxed">
                                    "{report.description}"
                                </p>
                            </div>
                        ))}
                        {reports.length === 0 && (
                            <div className="col-span-full py-16 text-center text-[var(--color-text-muted)] font-medium">
                                Belum ada laporan yang disetujui. Lingkungan aman!
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
