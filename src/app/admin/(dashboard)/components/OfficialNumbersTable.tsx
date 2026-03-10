"use client";

import { useState } from "react";
import { Plus, Trash2, Edit2, ShieldCheck, X } from "lucide-react";
import { useRouter } from "next/navigation";

interface OfficialNumber {
    id: string;
    entityName: string;
    phoneNumber: string;
    category: string;
    verified: boolean;
    createdAt: Date;
}

export default function OfficialNumbersTable({ initialData }: { initialData: OfficialNumber[] }) {
    const [numbers, setNumbers] = useState<OfficialNumber[]>(initialData);
    const [isAdding, setIsAdding] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [formData, setFormData] = useState({ entityName: "", phoneNumber: "", category: "BANK" });
    const router = useRouter();

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editId) {
                const res = await fetch(`/api/admin/official-numbers/${editId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData)
                });
                if (res.ok) {
                    const updated = await res.json();
                    setNumbers(prev => prev.map(n => n.id === editId ? updated : n));
                }
            } else {
                const res = await fetch(`/api/admin/official-numbers`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData)
                });
                if (res.ok) {
                    const created = await res.json();
                    setNumbers(prev => [created, ...prev]);
                }
            }
            setIsAdding(false);
            setEditId(null);
            setFormData({ entityName: "", phoneNumber: "", category: "BANK" });
            router.refresh();
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Yakin ingin menghapus nomor ini?")) return;
        try {
            await fetch(`/api/admin/official-numbers/${id}`, { method: "DELETE" });
            setNumbers(prev => prev.filter(n => n.id !== id));
            router.refresh();
        } catch (error) {
            console.error(error);
        }
    };

    const startEdit = (num: OfficialNumber) => {
        setFormData({ entityName: num.entityName, phoneNumber: num.phoneNumber, category: num.category });
        setEditId(num.id);
        setIsAdding(true);
    };

    const cancelEdit = () => {
        setIsAdding(false);
        setEditId(null);
        setFormData({ entityName: "", phoneNumber: "", category: "BANK" });
    };

    return (
        <div className="w-full text-slate-800">
            <div className="p-4 flex justify-between items-center border-b border-[var(--color-bg-panel-border)]">
                <h2 className="text-lg font-bold">Daftar White Pages</h2>
                <button
                    onClick={() => setIsAdding(true)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded shadow-sm text-sm font-medium transition-colors"
                >
                    <Plus size={16} /> Tambah Nomor
                </button>
            </div>

            {isAdding && (
                <div className="p-4 bg-slate-50 border-b border-[var(--color-bg-panel-border)]">
                    <form onSubmit={handleSave} className="flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1 w-full space-y-1">
                            <label className="text-xs font-semibold text-slate-500">Nama Instansi</label>
                            <input
                                required
                                value={formData.entityName}
                                onChange={e => setFormData({ ...formData, entityName: e.target.value })}
                                className="w-full bg-white border border-[var(--color-bg-panel-border)] rounded px-3 py-2 text-sm text-[var(--color-text-main)] focus:outline-none focus:border-blue-500"
                                placeholder="Bank BCA"
                            />
                        </div>
                        <div className="flex-1 w-full space-y-1">
                            <label className="text-xs font-semibold text-slate-500">Nomor Telepon</label>
                            <input
                                required
                                value={formData.phoneNumber}
                                onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                                className="w-full bg-white border border-[var(--color-bg-panel-border)] rounded px-3 py-2 text-sm text-[var(--color-text-main)] focus:outline-none focus:border-blue-500"
                                placeholder="1500888"
                            />
                        </div>
                        <div className="flex-1 w-full space-y-1">
                            <label className="text-xs font-semibold text-slate-500">Kategori</label>
                            <select
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                className="w-full bg-white border border-[var(--color-bg-panel-border)] rounded px-3 py-2 text-sm text-[var(--color-text-main)] focus:outline-none focus:border-blue-500"
                            >
                                <option value="BANK">BANK</option>
                                <option value="E-COMMERCE">E-COMMERCE</option>
                                <option value="GOVERNMENT">GOVERNMENT</option>
                                <option value="TELECOM">TELECOM</option>
                                <option value="OTHER">OTHER</option>
                            </select>
                        </div>
                        <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0">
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
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-[var(--color-bg-panel-border)] text-slate-500">
                        <tr>
                            <th className="px-6 py-4 font-medium">Instansi</th>
                            <th className="px-6 py-4 font-medium">Nomor</th>
                            <th className="px-6 py-4 font-medium">Kategori</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                            <th className="px-6 py-4 font-medium text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-bg-panel-border)]">
                        {numbers.map((num) => (
                            <tr key={num.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 font-bold text-[var(--color-text-main)]">{num.entityName}</td>
                                <td className="px-6 py-4 font-mono font-medium text-slate-600">{num.phoneNumber}</td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center rounded-full bg-blue-500/10 px-2 py-1 text-xs font-semibold text-blue-600 ring-1 ring-inset ring-blue-500/20">
                                        {num.category}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-1.5 text-[var(--color-primary)] font-medium">
                                        <ShieldCheck size={16} /> <span className="text-xs">Terverifikasi</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right space-x-2 w-[120px]">
                                    <button onClick={() => startEdit(num)} className="p-1.5 text-slate-400 hover:text-blue-600 bg-slate-100 rounded hover:bg-slate-200 transition">
                                        <Edit2 size={16} />
                                    </button>
                                    <button onClick={() => handleDelete(num.id)} className="p-1.5 text-slate-400 hover:text-[var(--color-danger)] bg-slate-100 rounded hover:bg-slate-200 transition">
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {numbers.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                                    Belum ada nomor resmi terdaftar.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
