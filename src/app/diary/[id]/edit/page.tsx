'use client';

import React, { useEffect, useState, use } from 'react';
import { DiaryEntryForm } from '@/components/DiaryEntryForm';
import { LoadingSpinner } from '@/components/ui/Loading';

export default function EditDiaryEntryPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [entry, setEntry] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchEntry = async () => {
            try {
                const res = await fetch(`/api/diary/${id}`);
                if (res.ok) {
                    setEntry(await res.json());
                } else {
                    setError('Entry not found');
                }
            } catch (err) {
                setError('Failed to load entry');
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchEntry();
    }, [id]);

    if (loading) return <div className="mt-20"><LoadingSpinner /></div>;
    if (error) return <div className="text-red-500 text-center mt-20">{error}</div>;

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-white">Edit Entry</h1>
            </div>
            <DiaryEntryForm initialData={entry} isEdit />
        </div>
    );
}
