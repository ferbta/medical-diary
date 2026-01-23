'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { format, parse } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Loader2, Calendar as CalendarIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ImageUploader } from '@/components/ImageUploader';
import { Calendar } from '@/components/Calendar';
import { Toast } from '@/components/ui/Toast';

interface DiaryEntryFormProps {
    initialData?: any;
    isEdit?: boolean;
}

export function DiaryEntryForm({ initialData, isEdit = false }: DiaryEntryFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [showCalendar, setShowCalendar] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const calendarRef = useRef<HTMLDivElement>(null);

    const [formData, setFormData] = useState({
        title: initialData?.title || '',
        content: initialData?.content || '',
        examinationDate: initialData?.examinationDate
            ? format(new Date(initialData.examinationDate), 'yyyy-MM-dd')
            : format(new Date(), 'yyyy-MM-dd'),
        images: initialData?.images?.map((img: any) => img.publicId) || [],
        tagIDs: initialData?.tags?.map((tag: any) => tag.id) || [],
    });

    const [availableTags, setAvailableTags] = useState<any[]>([]);

    useEffect(() => {
        fetchTags();

        // Close calendar when clicking outside
        const handleClickOutside = (event: MouseEvent) => {
            if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
                setShowCalendar(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchTags = async () => {
        try {
            const res = await fetch('/api/tags');
            if (res.ok) {
                setAvailableTags(await res.json());
            }
        } catch (error) {
            console.error('Failed to fetch tags', error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleDateChange = (date: Date) => {
        setFormData(prev => ({
            ...prev,
            examinationDate: format(date, 'yyyy-MM-dd')
        }));
        setShowCalendar(false);
    };

    const handleTagToggle = (tagId: string) => {
        setFormData(prev => {
            const currentTags = prev.tagIDs;
            if (currentTags.includes(tagId)) {
                return { ...prev, tagIDs: currentTags.filter((id: string) => id !== tagId) };
            } else {
                return { ...prev, tagIDs: [...currentTags, tagId] };
            }
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const url = isEdit ? `/api/diary/${initialData.id}` : '/api/diary';
            const method = isEdit ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setToast({
                    message: isEdit ? 'Đã cập nhật ghi chép thành công' : 'Đã tạo ghi chép mới thành công',
                    type: 'success'
                });
                setTimeout(() => {
                    router.push('/dashboard');
                    router.refresh();
                }, 2000);
            } else {
                setToast({ message: 'Không thể lưu ghi chép', type: 'error' });
            }
        } catch (error) {
            console.error('Error saving entry:', error);
        } finally {
            setLoading(false);
        }
    };

    const displayDate = format(new Date(formData.examinationDate), 'dd/MM/yyyy');

    return (
        <Card className="max-w-3xl mx-auto">
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Tiêu đề</label>
                        <input
                            type="text"
                            name="title"
                            required
                            value={formData.title}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-md px-4 py-2 text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
                            placeholder="vd: Khám tổng quát hàng năm"
                        />
                    </div>

                    <div className="relative" ref={calendarRef}>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Ngày khám</label>
                        <div className="relative">
                            <input
                                type="text"
                                readOnly
                                value={displayDate}
                                onClick={() => setShowCalendar(!showCalendar)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-md px-4 py-2 text-white focus:ring-2 focus:ring-sky-500 focus:outline-none cursor-pointer"
                            />
                            <CalendarIcon
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4 pointer-events-none"
                            />
                        </div>
                        {showCalendar && (
                            <div className="absolute z-50 top-full mt-2 left-0 sm:left-auto sm:right-0 shadow-2xl w-[calc(100vw-4rem)] sm:w-[320px] max-w-[calc(100vw-2rem)]">
                                <Calendar
                                    selectedDate={new Date(formData.examinationDate)}
                                    onSelectDate={handleDateChange}
                                />
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Nội dung</label>
                        <textarea
                            name="content"
                            rows={6}
                            value={formData.content}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-md px-4 py-2 text-white focus:ring-2 focus:ring-sky-500 focus:outline-none font-sans"
                            placeholder="Nhập ghi chú của bạn tại đây..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Hình ảnh</label>
                        <ImageUploader
                            images={formData.images}
                            onChange={(imgs) => setFormData(prev => ({ ...prev, images: imgs }))}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Thẻ (Tags)</label>
                        <div className="flex flex-wrap gap-2">
                            {availableTags.map(tag => (
                                <button
                                    key={tag.id}
                                    type="button"
                                    onClick={() => handleTagToggle(tag.id)}
                                    className={`px-3 py-1 rounded-full text-sm transition-colors ${formData.tagIDs.includes(tag.id)
                                        ? 'bg-sky-500 text-white'
                                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                        }`}
                                >
                                    {tag.name}
                                </button>
                            ))}
                        </div>
                        {availableTags.length === 0 && (
                            <p className="text-xs text-slate-500 mt-1">Không có thẻ nào. Hãy tạo thẻ trong phần Quản lý thẻ.</p>
                        )}
                    </div>

                    <div className="flex justify-end pt-4 gap-4">
                        <Button type="button" variant="ghost" onClick={() => router.back()}>Hủy</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
                            {isEdit ? 'Cập nhật' : 'Tạo mới'}
                        </Button>
                    </div>
                </form>
            </CardContent>

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </Card>
    );
}
