'use client';

import React, { useEffect, useState } from 'react';
import { Tag as TagIcon, Plus, Edit2, Trash2, Save, X, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/Loading';
import { Toast } from '@/components/ui/Toast';

interface Tag {
    id: string;
    name: string;
}

export default function TagsPage() {
    const [tags, setTags] = useState<Tag[]>([]);
    const [loading, setLoading] = useState(true);
    const [newTagName, setNewTagName] = useState('');
    const [editingTag, setEditingTag] = useState<Tag | null>(null);
    const [error, setError] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        fetchTags();
    }, []);

    const fetchTags = async () => {
        try {
            const res = await fetch('/api/tags');
            if (res.ok) {
                setTags(await res.json());
            }
        } catch (err) {
            console.error('Failed to fetch tags', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!newTagName.trim()) return;

        setIsCreating(true);
        try {
            const res = await fetch('/api/tags', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newTagName }),
            });

            if (res.ok) {
                setNewTagName('');
                fetchTags();
                setToast({ message: 'Đã tạo thẻ mới thành công', type: 'success' });
            } else {
                const data = await res.json();
                const msg = data.error || 'Không thể tạo thẻ';
                setError(msg);
                setToast({ message: msg, type: 'error' });
            }
        } catch (err) {
            setError('Không thể tạo thẻ');
        } finally {
            setIsCreating(false);
        }
    };

    const handleUpdate = async () => {
        if (!editingTag || !editingTag.name.trim()) return;
        setError('');

        setIsUpdating(true);
        try {
            const res = await fetch(`/api/tags/${editingTag.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: editingTag.name }),
            });

            if (res.ok) {
                setEditingTag(null);
                fetchTags();
                setToast({ message: 'Đã cập nhật thẻ thành công', type: 'success' });
            } else {
                const data = await res.json();
                const msg = data.error || 'Không thể cập nhật thẻ';
                setError(msg);
                setToast({ message: msg, type: 'error' });
            }
        } catch (err) {
            setError('Không thể cập nhật thẻ');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDelete = async (id: string) => {
        setError('');
        if (!confirm('Bạn có chắc chắn muốn xóa thẻ này?')) return;

        setDeletingId(id);
        try {
            const res = await fetch(`/api/tags/${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchTags();
                setToast({ message: 'Đã xóa thẻ thành công', type: 'success' });
            } else {
                const data = await res.json();
                const msg = data.error || 'Không thể xóa thẻ';
                setError(msg);
                setToast({ message: msg, type: 'error' });
            }
        } catch (err) {
            setError('Không thể xóa thẻ');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-white mb-6">Quản lý Thẻ</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Tạo thẻ mới</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Tên thẻ</label>
                                <input
                                    type="text"
                                    value={newTagName}
                                    onChange={(e) => setNewTagName(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-md px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                                    placeholder="vd: Khám thai, Siêu âm..."
                                />
                            </div>
                            <Button type="submit" disabled={!newTagName.trim() || isCreating}>
                                {isCreating ? (
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                ) : (
                                    <Plus className="h-4 w-4 mr-2" />
                                )}
                                Thêm thẻ
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Các thẻ hiện có</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <LoadingSpinner />
                        ) : tags.length === 0 ? (
                            <p className="text-slate-500">Không tìm thấy thẻ nào.</p>
                        ) : (
                            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                                {error && (
                                    <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-md text-sm flex items-start gap-2 mb-4">
                                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                                        {error}
                                    </div>
                                )}

                                {tags.map((tag) => (
                                    <div
                                        key={tag.id}
                                        className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 group hover:border-slate-600 transition-colors"
                                    >
                                        {editingTag?.id === tag.id ? (
                                            <div className="flex bg-slate-800 rounded-md border border-slate-600 flex-1 mr-2">
                                                <input
                                                    type="text"
                                                    value={editingTag.name}
                                                    onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                                                    className="bg-transparent px-3 py-1 text-white focus:outline-none flex-1"
                                                    autoFocus
                                                />
                                                <button
                                                    onClick={handleUpdate}
                                                    className="px-2 hover:text-green-400 disabled:opacity-50"
                                                    disabled={isUpdating}
                                                >
                                                    {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                                </button>
                                                <button onClick={() => setEditingTag(null)} className="px-2 hover:text-red-400">
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 text-slate-300">
                                                <TagIcon className="h-4 w-4 text-sky-500" />
                                                <span>{tag.name}</span>
                                            </div>
                                        )}

                                        {editingTag?.id !== tag.id && (
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 p-0"
                                                    onClick={() => setEditingTag(tag)}
                                                >
                                                    <Edit2 className="h-4 w-4 text-slate-400 hover:text-white" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 p-0"
                                                    onClick={() => handleDelete(tag.id)}
                                                    disabled={deletingId === tag.id}
                                                >
                                                    {deletingId === tag.id ? (
                                                        <Loader2 className="h-4 w-4 animate-spin text-red-500" />
                                                    ) : (
                                                        <Trash2 className="h-4 w-4 text-slate-400 hover:text-red-500" />
                                                    )}
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </div>
    );
}
