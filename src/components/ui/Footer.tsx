"use client";

import Link from "next/link";
import { Shield, Github, Twitter } from "lucide-react";
import { usePathname } from "next/navigation";

export default function Footer() {
    const pathname = usePathname();

    // Sembunyikan footer di area admin dashboard
    if (pathname?.startsWith("/admin")) {
        return null;
    }

    return (
        <footer className="w-full bg-[var(--color-bg-panel)] border-t border-[var(--color-bg-panel-border)] pt-16 pb-8 mt-auto z-10 relative text-sm">
            <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
                {/* Bagian Atas: 4 Kolom */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12 mb-16">
                    {/* Kolom 1: Brand & Desc */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex items-center gap-2 cursor-pointer">
                            <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center border border-[var(--color-primary)] shadow-sm">
                                <Shield className="text-[var(--color-primary)]" size={18} />
                            </div>
                            <span className="text-xl font-bold tracking-wider text-[var(--color-text-main)]">
                                <span className="text-[var(--color-primary)] font-black text-xl italic tracking-tighter">WA</span>
                                <span className="text-emerald-400 font-semibold tracking-wide ml-1">SHIELD</span>
                            </span>
                        </div>
                        <p className="text-[var(--color-text-muted)] leading-relaxed max-w-sm">
                            Menjadikan ruang siber Indonesia lebih aman bagi semua orang, satu ancaman pada satu waktu. Dibangun berdasarkan keamanan intelijen massa.
                        </p>
                        <div className="flex items-center gap-4 text-slate-500">
                            <Link href="#" className="hover:text-[var(--color-primary)] transition-colors">
                                <Twitter size={20} />
                            </Link>
                            <Link href="#" className="hover:text-[var(--color-primary)] transition-colors">
                                <Github size={20} />
                            </Link>
                        </div>
                    </div>

                    {/* Kolom 2: Produk */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-[var(--color-text-main)] uppercase tracking-wider text-xs">PRODUK</h4>
                        <ul className="space-y-3 text-[var(--color-text-muted)]">
                            <li><Link href="/" className="hover:text-[var(--color-primary)] transition-colors">Fitur Deteksi</Link></li>
                            <li><Link href="/" className="hover:text-[var(--color-primary)] transition-colors">Keamanan</Link></li>
                            <li><Link href="/admin/login" className="hover:text-[var(--color-primary)] transition-colors">Admin Panel</Link></li>
                        </ul>
                    </div>

                    {/* Kolom 3: Resources */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-[var(--color-text-main)] uppercase tracking-wider text-xs">SUMBER DAYA</h4>
                        <ul className="space-y-3 text-[var(--color-text-muted)]">
                            <li><Link href="/community" className="hover:text-[var(--color-primary)] transition-colors">Jurnal (Blog)</Link></li>
                            <li><Link href="#" className="hover:text-[var(--color-primary)] transition-colors">Pusat Bantuan</Link></li>
                            <li><Link href="/community" className="hover:text-[var(--color-primary)] transition-colors">Komunitas</Link></li>
                        </ul>
                    </div>

                    {/* Kolom 4: Perusahaan */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-[var(--color-text-main)] uppercase tracking-wider text-xs">PERUSAHAAN</h4>
                        <ul className="space-y-3 text-[var(--color-text-muted)]">
                            <li><Link href="#" className="hover:text-[var(--color-primary)] transition-colors">Tentang Kami</Link></li>
                            <li><Link href="#" className="hover:text-[var(--color-primary)] transition-colors">Privasi</Link></li>
                            <li><Link href="#" className="hover:text-[var(--color-primary)] transition-colors">Ketentuan</Link></li>
                        </ul>
                    </div>
                </div>

                {/* Bagian Bawah: Hak Cipta & Legal */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-[var(--color-bg-panel-border)] text-[13px] text-[var(--color-text-muted)]">
                    <p>© {new Date().getFullYear()} WA-SHIELD Project. Hak cipta dilindungi undang-undang.</p>
                    <div className="flex items-center gap-6">
                        <Link href="#" className="hover:text-[var(--color-text-main)] transition-colors">Kebijakan Privasi</Link>
                        <Link href="#" className="hover:text-[var(--color-text-main)] transition-colors">Ketentuan Layanan</Link>
                        <Link href="#" className="hover:text-[var(--color-text-main)] transition-colors">Pengaturan Cookie</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
