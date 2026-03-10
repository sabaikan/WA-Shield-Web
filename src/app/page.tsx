"use client";

import { useState } from "react";
import SearchPortal from "@/components/ui/SearchPortal";
import LaporForm from "@/components/forms/LaporForm";
import { Shield, Zap, Database, GlobeLock, ShieldAlert, FileSearch, Link2, QrCode, PhoneOff } from "lucide-react";
import Link from "next/link";
import ChatSimulation from "@/components/ui/ChatSimulation";

export default function Home() {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div className="min-h-screen bg-grid-pattern relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--color-bg-base)] to-[var(--color-bg-base)] z-0" />

      {/* Header/Nav */}
      <header className="relative z-20 w-full px-6 py-4 flex items-center justify-between glass-panel border-x-0 border-t-0 border-b border-[var(--color-bg-panel-border)]">
        <div className="flex items-center gap-2 cursor-pointer">
          <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center border border-[var(--color-primary)] shadow-sm">
            <Shield className="text-[var(--color-primary)]" size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-wider text-[var(--color-text-main)]">
            <span className="text-[var(--color-primary)] font-black text-xl italic tracking-tighter">WA</span>
            <span className="text-emerald-400 font-semibold tracking-wide ml-1">SHIELD</span>
          </h1>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--color-text-muted)]">
          <Link href="/" className="hover:text-[var(--color-primary)] transition-colors">Analyzer</Link>
          <Link href="/community" className="hover:text-[var(--color-primary)] transition-colors">Pantauan Komunitas</Link>
          <Link href="/white-pages" className="hover:text-[var(--color-primary)] transition-colors">Nomor Resmi</Link>
        </nav>

        <button
          onClick={() => setIsFormOpen(true)}
          className="px-4 py-2 text-sm bg-[var(--color-bg-panel)] border border-[var(--color-bg-panel-border)] rounded hover:border-[var(--color-danger)] hover:text-[var(--color-danger)] transition-all text-[var(--color-text-main)] shadow-sm font-semibold"
        >
          Lapor Penipu
        </button>
      </header>

      {/* Form Pelaporan Modal */}
      <LaporForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={() => setIsFormOpen(false)}
      />

      {/* Main Hero */}
      <main className="relative z-10 container mx-auto px-4 pt-16 pb-24 flex flex-col items-center justify-center min-h-[85vh]">
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[var(--color-danger)] text-xs font-mono uppercase tracking-widest mb-4 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[var(--color-danger)] animate-pulse" />
            Global Threat Intelligence Active
          </div>

          <h2 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-slate-900 to-slate-500 tracking-tight leading-tight">
            Stop Penipuan Sebelum <br className="hidden md:block" />
            <span className="text-[var(--color-text-main)]">Menjadi <span className="text-[var(--color-danger)] border-b-4 border-[var(--color-danger)]">Korban.</span></span>
          </h2>

          <p className="text-[var(--color-text-muted)] text-lg md:text-xl max-w-2xl mx-auto">
            Analisis keamanan file APK, periksa tautan phishing, dan identifikasi nomor telepon penipu dalam hitungan detik. Semua didukung oleh intelligence crowdsourced dan pemindaian Artificial Intelligence terdepan.
          </p>
        </div>

        {/* Portal Pencarian */}
        <SearchPortal />

        {/* Features Highlights */}
        <div className="w-full max-w-6xl mx-auto mt-28 text-center">
          {/* Section Header */}
          <p className="text-[var(--color-primary)] font-bold text-sm uppercase tracking-[0.2em] mb-3">FITUR</p>
          <h3 className="text-3xl md:text-4xl font-extrabold text-[var(--color-text-main)] mb-4">
            Semua yang Kamu Butuhkan untuk Tetap Aman
          </h3>
          <p className="text-[var(--color-text-muted)] text-base md:text-lg max-w-2xl mx-auto mb-14">
            Kami menggunakan teknologi pemindaian canggih yang dibungkus dalam antarmuka chat sederhana untuk menjaga kehidupan digitalmu tetap aman, 24/7.
          </p>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: FileSearch,
                iconBg: "bg-blue-100",
                iconColor: "text-blue-600",
                title: "Scan File",
                desc: "Unggah dokumen atau media apapun untuk langsung memeriksa virus sebelum kamu membukanya."
              },
              {
                icon: Link2,
                iconBg: "bg-emerald-100",
                iconColor: "text-emerald-600",
                title: "Periksa Link",
                desc: "Tempelkan URL mencurigakan untuk memverifikasi apakah aman diklik atau jebakan phishing."
              },
              {
                icon: QrCode,
                iconBg: "bg-red-100",
                iconColor: "text-red-500",
                title: "Scan QR",
                desc: "Kirim foto kode QR untuk memecahkan kode dan memindainya sebelum membuka dengan ponselmu."
              },
              {
                icon: PhoneOff,
                iconBg: "bg-rose-100",
                iconColor: "text-rose-500",
                title: "Lapor Nomor",
                desc: "Periksa atau laporkan nomor spam secara cepat untuk memperingatkan komunitas dan memblokir panggilan."
              }
            ].map((feat, idx) => (
              <div key={idx} className="bg-[var(--color-bg-panel)] border border-[var(--color-bg-panel-border)] p-6 rounded-2xl text-left flex flex-col gap-4 group hover:-translate-y-1 hover:shadow-lg transition-all duration-300 cursor-default">
                <div className={`w-12 h-12 rounded-xl ${feat.iconBg} flex items-center justify-center ${feat.iconColor} group-hover:scale-110 transition-transform duration-300`}>
                  <feat.icon size={24} />
                </div>
                <h4 className="text-[var(--color-text-main)] font-bold text-lg">{feat.title}</h4>
                <p className="text-[var(--color-text-muted)] text-sm leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Intro Section: What is WA Shield & WA Chat Mockup */}
        <div className="w-full max-w-6xl mx-auto mt-32 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 text-[var(--color-primary-dark)] text-xs font-mono uppercase tracking-widest mb-2 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[var(--color-primary)]" />
              Apa itu WA Shield?
            </div>
            <h3 className="text-4xl font-extrabold text-[var(--color-text-main)] leading-tight">
              Asisten Keamanan Cyber Pribadi Anda
            </h3>
            <p className="text-lg text-[var(--color-text-muted)] leading-relaxed">
              WA Shield lahir untuk memberantas penipuan daring yang kerap terjadi di platform messaging.
              Mendapatkan kiriman file APK undangan pernikahan? Menemukan tautan hadiah subsidi? Atau dihubungi nomor asing?
            </p>
            <p className="text-lg text-[var(--color-text-muted)] leading-relaxed">
              Jangan klik apapun! Forward pesan tersebut atau unggah ke WA Shield untuk membuktikan apakah transaksi tersebut aman atau merupakan upaya manipulasi siber.
            </p>
          </div>

          <div className="flex justify-center items-center w-full">
            <ChatSimulation />
          </div>
        </div>
      </main>

      {/* CTA Section - Full Width, menyentuh footer */}
      <section className="w-full bg-[var(--color-primary)]/5 border-t border-[var(--color-bg-panel-border)] py-20 px-6 flex flex-col items-center text-center relative z-10">
        {/* Avatar Badge */}
        <div className="inline-flex items-center gap-3 bg-[var(--color-bg-panel)] rounded-full pl-1 pr-4 py-1 shadow-sm border border-[var(--color-bg-panel-border)] mb-8">
          <div className="flex -space-x-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-300 to-orange-400 border-2 border-[var(--color-bg-panel)] flex items-center justify-center text-[10px] font-bold text-white">A</div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 border-2 border-[var(--color-bg-panel)] flex items-center justify-center text-[10px] font-bold text-white">B</div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 border-2 border-[var(--color-bg-panel)] flex items-center justify-center text-[10px] font-bold text-white">C</div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 border-2 border-[var(--color-bg-panel)] flex items-center justify-center text-[10px] font-bold text-white">D</div>
          </div>
          <span className="text-sm font-medium text-[var(--color-text-muted)]">Bergabung dengan 2.000+ pengguna baru</span>
        </div>

        {/* Heading */}
        <h3 className="text-3xl md:text-4xl font-extrabold text-[var(--color-text-main)] mb-4">
          Siap untuk Chat yang Lebih Aman?
        </h3>
        <p className="text-[var(--color-text-muted)] text-base md:text-lg max-w-xl mx-auto mb-10">
          Mulai lindungi informasi pribadimu sekarang. Tidak perlu kartu kredit, cukup bot ramah yang siap membantumu.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <a
            href="https://wa.me/6285177827496"
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-full transition-all duration-300 shadow-lg hover:shadow-xl text-base"
          >
            Mulai Gratis
          </a>
          <Link
            href="/community"
            className="px-8 py-3 bg-[var(--color-bg-panel)] border border-[var(--color-bg-panel-border)] hover:border-[var(--color-primary)] text-[var(--color-text-main)] font-semibold rounded-full transition-all duration-300 shadow-sm hover:shadow-md text-base"
          >
            Lihat Komunitas
          </Link>
        </div>
      </section>
    </div>
  );
}
