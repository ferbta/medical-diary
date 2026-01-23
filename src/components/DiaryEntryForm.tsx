'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/Loading';
import { ImageUploader } from '@/components/ImageUploader';

interface DiaryEntryFormProps {
    initialData?: any;
    isEdit?: boolean;
}

export function DiaryEntryForm({ initialData, isEdit = false }: DiaryEntryFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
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
                router.push('/dashboard');
                router.refresh();
            } else {
                console.error('Failed to save entry');
            }
        } catch (error) {
            console.error('Error saving entry:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="max-w-3xl mx-auto">
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Title</label>
                        <input
                            type="text"
                            name="title"
                            required
                            value={formData.title}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-md px-4 py-2 text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
                            placeholder="e.g. Annual Checkup"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Examination Date</label>
                        <input
                            type="date"
                            name="examinationDate"
                            required
                            value={formData.examinationDate}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-md px-4 py-2 text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Content</label>
                        <textarea
                            name="content"
                            required
                            rows={6}
                            value={formData.content}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-md px-4 py-2 text-white focus:ring-2 focus:ring-sky-500 focus:outline-none font-sans"
                            placeholder="Write your notes here..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Images</label>
                        <ImageUploader
                            images={formData.images}
                            onChange={(imgs) => setFormData(prev => ({ ...prev, images: imgs }))}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Tags</label>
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
                            <p className="text-xs text-slate-500 mt-1">No tags available. Create some in Tag Management.</p>
                        )}
                    </div>

                    <div className="flex justify-end pt-4 gap-4">
                        <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
                            {isEdit ? 'Update Entry' : 'Create Entry'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
