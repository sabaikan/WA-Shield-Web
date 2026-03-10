"use client";

import { useState } from "react";
import { X, Loader2, Search, Plus, Edit2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function UsersTable({ initialUsers }: { initialUsers: any[] }) {
    const [users, setUsers] = useState(initialUsers);
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [isAdding, setIsAdding] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [formData, setFormData] = useState({ name: "", email: "", role: "MODERATOR", password: "" });
    const router = useRouter();

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    );

    const handleDelete = async (id: string) => {
        if (!confirm("Yakin ingin menghapus user ini?")) return;
        setLoadingId(id);
        try {
            const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
            if (res.ok) {
                setUsers(users.filter(u => u.id !== id));
                router.refresh();
            } else {
                const data = await res.json();
                alert(data.error || "Gagal menghapus user.");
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
                const res = await fetch(`/api/admin/users/${editId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        name: formData.name,
                        email: formData.email,
                        role: formData.role,
                        password: formData.password || undefined
                    })
                });
                if (res.ok) {
                    const updated = await res.json();
                    setUsers(users.map(u => u.id === editId ? { ...u, ...updated } : u));
                } else {
                    const data = await res.json();
                    alert(data.error || "Gagal memperbarui user");
                    return;
                }
            } else {
                const res = await fetch(`/api/admin/users`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData)
                });
                if (res.ok) {
                    const created = await res.json();
                    setUsers([created, ...users]);
                } else {
                    const data = await res.json();
                    alert(data.error || "Gagal menambah user");
                    return;
                }
            }
            setIsAdding(false);
            setEditId(null);
            setFormData({ name: "", email: "", role: "MODERATOR", password: "" });
            router.refresh();
        } catch (error) {
            console.error("Save error:", error);
        }
    };

    const startEdit = (user: any) => {
        setFormData({ name: user.name, email: user.email, role: user.role, password: "" });
        setEditId(user.id);
        setIsAdding(true);
    };

    const cancelEdit = () => {
        setIsAdding(false);
        setEditId(null);
        setFormData({ name: "", email: "", role: "MODERATOR", password: "" });
    };

    return (
        <div className="w-full">
            <div className="p-4 border-b border-[var(--color-bg-panel-border)] flex justify-between items-center flex-wrap gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Cari nama / email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="rounded-lg border border-[var(--color-bg-panel-border)] bg-slate-50 py-2 pl-10 pr-4 text-sm text-[var(--color-text-main)] placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow-sm text-sm font-medium transition-colors"
                >
                    <Plus size={16} /> Tambah User
                </button>
            </div>

            {isAdding && (
                <div className="p-4 bg-slate-50 border-b border-[var(--color-bg-panel-border)]">
                    <form onSubmit={handleSave} className="flex flex-col md:flex-row gap-4 items-end flex-wrap">
                        <div className="flex-1 min-w-[200px] space-y-1">
                            <label className="text-xs font-semibold text-slate-500">Nama Lengkap</label>
                            <input
                                required
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-white border border-[var(--color-bg-panel-border)] rounded px-3 py-2 text-sm text-[var(--color-text-main)] focus:outline-none focus:border-blue-500"
                                placeholder="Jhon Doe"
                            />
                        </div>
                        <div className="flex-1 min-w-[200px] space-y-1">
                            <label className="text-xs font-semibold text-slate-500">Email</label>
                            <input
                                required
                                type="email"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                className="w-full bg-white border border-[var(--color-bg-panel-border)] rounded px-3 py-2 text-sm text-[var(--color-text-main)] focus:outline-none focus:border-blue-500"
                                placeholder="jhon@washield.id"
                            />
                        </div>
                        <div className="flex-1 space-y-1">
                            <label className="text-xs font-semibold text-slate-500">Role</label>
                            <select
                                value={formData.role}
                                onChange={e => setFormData({ ...formData, role: e.target.value })}
                                className="w-full bg-white border border-[var(--color-bg-panel-border)] rounded px-3 py-2 text-sm text-[var(--color-text-main)] focus:outline-none focus:border-blue-500"
                            >
                                <option value="MODERATOR">MODERATOR</option>
                                <option value="SUPER_ADMIN">SUPER ADMIN</option>
                            </select>
                        </div>
                        <div className="flex-1 space-y-1">
                            <label className="text-xs font-semibold text-slate-500">Password</label>
                            <input
                                required={!editId}
                                type="password"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                className="w-full bg-white border border-[var(--color-bg-panel-border)] rounded px-3 py-2 text-sm text-[var(--color-text-main)] focus:outline-none focus:border-blue-500"
                                placeholder={editId ? "(Kosongkan jika tak diubah)" : "Password baru"}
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
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-[var(--color-bg-panel-border)]">
                        <tr>
                            <th className="px-6 py-4 font-medium">Nama</th>
                            <th className="px-6 py-4 font-medium">Email</th>
                            <th className="px-6 py-4 font-medium">Role</th>
                            <th className="px-6 py-4 font-medium">Terdaftar</th>
                            <th className="px-6 py-4 font-medium text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-bg-panel-border)]">
                        {filteredUsers.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-400 font-medium">
                                    Belum ada data user.
                                </td>
                            </tr>
                        ) : (
                            filteredUsers.map((user: any) => (
                                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 font-bold text-[var(--color-text-main)]">{user.name}</td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">{user.email}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold border
                      ${user.role === 'SUPER_ADMIN' ? 'bg-purple-100 border-purple-200 text-purple-700' :
                                                user.role === 'MODERATOR' ? 'bg-blue-100 border-blue-200 text-blue-700' :
                                                    'bg-slate-100 border-slate-200 text-slate-600'}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-medium">
                                        {new Date(user.createdAt).toLocaleDateString("id-ID")}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => startEdit(user)}
                                                className="inline-flex items-center justify-center rounded-lg bg-slate-100 p-2 text-slate-500 hover:bg-slate-200 hover:text-blue-600 transition-colors border border-slate-200"
                                                title="Edit User"
                                            >
                                                <Edit2 className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user.id)}
                                                disabled={loadingId === user.id}
                                                className="inline-flex items-center justify-center rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50 transition-colors border border-red-200"
                                                title="Hapus User"
                                            >
                                                {loadingId === user.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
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
