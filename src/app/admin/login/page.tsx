"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Lock, Mail } from "lucide-react";

export default function AdminLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Login failed");
            }

            router.push("/admin");
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--color-bg-base)] bg-grid-pattern relative flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--color-bg-base)] to-[var(--color-bg-base)] z-0" />

            <div className="relative z-10 w-full max-w-md">
                <div className="glass-panel p-8 rounded-2xl border border-[var(--color-bg-panel-border)] shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-primary)]/5 rounded-full blur-3xl -z-10" />

                    <div className="flex flex-col items-center justify-center mb-8">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center border border-[var(--color-primary)] shadow-sm">
                                <Shield className="text-[var(--color-primary)]" size={24} />
                            </div>
                            <h1 className="text-xl font-bold tracking-wider text-[var(--color-text-main)]">
                                <span className="text-[var(--color-primary)] font-black text-xl italic tracking-tighter">WA</span>
                                <span className="text-emerald-400 font-semibold tracking-wide ml-1">SHIELD</span>
                            </h1>
                        </div>
                        <h2 className="text-xl font-bold tracking-wider text-[var(--color-text-main)] mt-2">
                            ADMIN PORTAL
                        </h2>
                        <p className="text-sm text-[var(--color-text-muted)] mt-2">Secure Access Portal</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm font-medium text-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--color-text-muted)]">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-[var(--color-bg-panel)] border border-[var(--color-bg-panel-border)] rounded-xl text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/50 focus:border-[var(--color-primary)] transition-all"
                                    placeholder="admin@washield.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--color-text-muted)]">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-[var(--color-bg-panel)] border border-[var(--color-bg-panel-border)] rounded-xl text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/50 focus:border-[var(--color-primary)] transition-all"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 bg-[var(--color-primary)] text-white font-bold rounded-xl shadow-lg shadow-[var(--color-primary)]/20 hover:bg-[var(--color-primary-dark)] hover:shadow-[var(--color-primary)]/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? "Authenticating..." : "Login to Dashboard"}
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs text-[var(--color-text-muted)] mt-6">
                    &copy; {new Date().getFullYear()} WA Shield. All rights reserved.
                </p>
            </div>
        </div>
    );
}
