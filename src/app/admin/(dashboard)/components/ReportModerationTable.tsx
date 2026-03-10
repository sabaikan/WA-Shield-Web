"use client";

import { useState } from "react";
import { Check, X, Loader2, Search, Plus, Edit2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ReportModerationTable({ initialReports }: { initialReports: any[] }) {
    const [reports, setReports] = useState(initialReports);
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [isAdding, setIsAdding] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [formData, setFormData] = useState({ callerNumber: "", description: "", category: "PENIPUAN" });
    const router = useRouter();

    const filteredReports = reports.filter(r =>
        r.callerNumber.includes(search) ||
        r.description.toLowerCase().includes(search.toLowerCase())
    );

    const handleAction = async (id: string, action: "APPROVED" | "REJECTED") => {
        setLoadingId(id);
        try {
            const res = await fetch(`/api/admin/reports/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: action })
            });

            if (res.ok) {
                setReports(reports.filter(r => r.id !== id));
                router.refresh();
            } else {
                alert("Gagal memperbarui status laporan.");
            }
        } catch (e) {
            console.error(e);
            alert("Terjadi kesalahan sistem.");
        } finally {
            setLoadingId(null);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editId) {
                const res = await fetch(`/api/admin/reports/${editId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData)
                });
                if (res.ok) {
                    const updated = await res.json();
                    setReports(reports.map(r => r.id === editId ? updated : r));
                }
            } else {
                const res = await fetch(`/api/admin/reports`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData)
                });
                if (res.ok) {
                    const created = await res.json();
                    setReports([created, ...reports]);
                }
            }
            setIsAdding(false);
            setEditId(null);
            setFormData({ callerNumber: "", description: "", category: "PENIPUAN" });
            router.refresh();
        } catch (error) {
            console.error("Save error:", error);
        }
    };

    const startEdit = (report: any) => {
        setFormData({ callerNumber: report.callerNumber, description: report.description, category: report.category || "PENIPUAN" });
        setEditId(report.id);
        setIsAdding(true);
    };

    const cancelEdit = () => {
        setIsAdding(false);
        setEditId(null);
        setFormData({ callerNumber: "", description: "", category: "PENIPUAN" });
    };

    return (
        <div className="w-full">
            <div className="p-4 border-b border-[var(--color-bg-panel-border)] flex justify-between items-center flex-wrap gap-4">
                <h3 className="text-lg font-bold text-[var(--color-text-main)]">Daftar Laporan Terpublikasi</h3>
                <div className="flex gap-4 items-center">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Cari nomor / deskripsi..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="rounded-lg border border-[var(--color-bg-panel-border)] bg-slate-50 py-2 pl-10 pr-4 text-sm text-[var(--color-text-main)] placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>
                    <button
                        onClick={() => setIsAdding(true)}
                        className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow-sm text-sm font-medium transition-colors"
                    >
                        <Plus size={16} /> Tambah Laporan
                    </button>
                </div>
            </div>

            {isAdding && (
                <div className="p-4 bg-slate-50 border-b border-[var(--color-bg-panel-border)]">
                    <form onSubmit={handleSave} className="flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1 w-full space-y-1">
                            <label className="text-xs font-semibold text-slate-500">Nomor Pelaku</label>
                            <input
                                required
                                value={formData.callerNumber}
                                onChange={e => setFormData({ ...formData, callerNumber: e.target.value })}
                                className="w-full bg-white border border-[var(--color-bg-panel-border)] rounded px-3 py-2 text-sm text-[var(--color-text-main)] focus:outline-none focus:border-blue-500"
                                placeholder="08123456789"
                            />
                        </div>
                        <div className="flex-1 w-full space-y-1">
                            <label className="text-xs font-semibold text-slate-500">Kategori</label>
                            <select
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                className="w-full bg-white border border-[var(--color-bg-panel-border)] rounded px-3 py-2 text-sm text-[var(--color-text-main)] focus:outline-none focus:border-blue-500"
                            >
                                <option value="PENIPUAN">PENIPUAN</option>
                                <option value="SPAM">SPAM</option>
                                <option value="JUDI_ONLINE">JUDI ONLINE</option>
                                <option value="PHISHING">PHISHING</option>
                                <option value="LAINNYA">LAINNYA</option>
                            </select>
                        </div>
                        <div className="flex-1 w-full space-y-1 flex-[2_2_0%]">
                            <label className="text-xs font-semibold text-slate-500">Deskripsi Kasus</label>
                            <input
                                required
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                className="w-full bg-white border border-[var(--color-bg-panel-border)] rounded px-3 py-2 text-sm text-[var(--color-text-main)] focus:outline-none focus:border-blue-500"
                                placeholder="Modus penipuan loker..."
                            />
                        </div>
                        <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0 pb-1">
                            <button type="submit" className="px-4 py-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded text-sm font-medium shadow-sm transition-colors">
                                Simpan
                            </button>
                            <button type="button" onClick={cancelEdit} className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded text-sm transition-colors">
                                <X size={20} />
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-[var(--color-text-muted)]">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-6 py-4 font-medium">Tanggal</th>
                            <th className="px-6 py-4 font-medium">Nomor Pelaku</th>
                            <th className="px-6 py-4 font-medium">Deskripsi</th>
                            <th className="px-6 py-4 font-medium">Kategori</th>
                            <th className="px-6 py-4 font-medium text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-bg-panel-border)]">
                        {filteredReports.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                                    Tidak ada laporan yang tersedia.
                                </td>
                            </tr>
                        ) : (
                            filteredReports.map((report) => (
                                <tr key={report.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {new Date(report.createdAt).toLocaleDateString("id-ID")}
                                    </td>
                                    <td className="px-6 py-4 font-bold text-[var(--color-text-main)]">
                                        {report.callerNumber}
                                    </td>
                                    <td className="px-6 py-4 max-w-sm truncate text-slate-600">
                                        {report.description}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600">
                                            {report.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => startEdit(report)}
                                                className="inline-flex items-center justify-center rounded-lg bg-slate-100 p-2 text-slate-500 hover:bg-slate-200 hover:text-blue-600 transition-colors border border-slate-200"
                                                title="Edit Laporan"
                                            >
                                                <Edit2 className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleAction(report.id, "REJECTED")}
                                                disabled={loadingId === report.id}
                                                className="inline-flex items-center justify-center rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50 transition-colors border border-red-200"
                                                title="Hapus / Tandai Spam"
                                            >
                                                {loadingId === report.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
