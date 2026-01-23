'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Edit, Trash2, Tag as TagIcon, ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/Loading';
import { ImageGallery } from '@/components/ImageGallery';
import { Toast } from '@/components/ui/Toast';

export default function DiaryDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [entry, setEntry] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        fetchEntry();
    }, [id]);

    const fetchEntry = async () => {
        try {
            const res = await fetch(`/api/diary/${id}`);
            if (res.ok) {
                setEntry(await res.json());
            } else {
                setError('Không tìm thấy ghi chép');
            }
        } catch (err) {
            setError('Không thể tải ghi chép');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (confirm('Bạn có chắc chắn muốn xóa ghi chép này không?')) {
            setIsDeleting(true);
            try {
                const res = await fetch(`/api/diary/${id}`, { method: 'DELETE' });
                if (res.ok) {
                    setToast({ message: 'Đã xóa ghi chép thành công', type: 'success' });
                    setTimeout(() => {
                        router.push('/dashboard');
                    }, 2000);
                } else {
                    setToast({ message: 'Không thể xóa ghi chép', type: 'error' });
                }
            } catch (error) {
                console.error('Delete failed', error);
                setToast({ message: 'Đã xảy ra lỗi khi xóa', type: 'error' });
            } finally {
                setIsDeleting(false);
            }
        }
    };

    if (loading) return <div className="mt-20"><LoadingSpinner /></div>;
    if (error || !entry) return <div className="text-red-500 text-center mt-20">{error || 'Entry not found'}</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <Button variant="ghost" onClick={() => router.back()} className="mb-6 pl-0 hover:pl-2 transition-all">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Quay lại
            </Button>

            {/* Hero Section / Images */}
            {entry.images && entry.images.length > 0 && (
                <div className="mb-8">
                    <h3 className="text-slate-400 text-sm font-semibold mb-3 uppercase tracking-wider">Hình ảnh khám bệnh</h3>
                    <ImageGallery images={entry.images} />
                </div>
            )}

            {/* Content */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">{entry.title}</h1>
                        <p className="text-sky-400 font-medium">
                            Ngày khám: {format(new Date(entry.examinationDate), 'dd/MM/yyyy')}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => router.push(`/diary/${entry.id}/edit`)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Sửa
                        </Button>
                        <Button
                            variant="danger"
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white"
                        >
                            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                        </Button>
                    </div>
                </div>

                <div className="prose prose-invert max-w-none mb-8 text-slate-300">
                    {/* Simple whitespace handling for now. Markdown renderer could be added later */}
                    <div className="whitespace-pre-wrap font-sans text-lg leading-relaxed">
                        {entry.content}
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-slate-800 pt-6">
                    {entry.tags.map((tag: any) => (
                        <span key={tag.id} className="px-3 py-1 bg-slate-800 text-sky-400 rounded-full text-sm flex items-center gap-2 border border-slate-700">
                            <TagIcon className="h-3 w-3" />
                            {tag.name}
                        </span>
                    ))}
                    {entry.tags.length === 0 && <span className="text-slate-500 text-sm italic">Không có thẻ</span>}
                </div>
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
