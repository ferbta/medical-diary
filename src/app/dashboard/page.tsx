'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Tag as TagIcon, X } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/Calendar';
import { DiaryEntryCard } from '@/components/DiaryEntryCard';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/Loading';
import { clsx } from 'clsx';

export default function DashboardPage() {
    const router = useRouter();
    const [entries, setEntries] = useState<any[]>([]);
    const [filteredEntries, setFilteredEntries] = useState<any[]>([]);
    const [availableTags, setAvailableTags] = useState<any[]>([]);

    // Filters
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTagId, setSelectedTagId] = useState<string | null>(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [selectedDate, searchQuery, selectedTagId, entries]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [diaryRes, tagsRes] = await Promise.all([
                fetch('/api/diary'),
                fetch('/api/tags')
            ]);

            if (diaryRes.ok && tagsRes.ok) {
                const diaryData = await diaryRes.json();
                const tagsData = await tagsRes.json();
                setEntries(diaryData);
                setAvailableTags(tagsData);
            }
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let result = [...entries];

        // Date Filter
        if (selectedDate) {
            const selectedStr = format(selectedDate, 'yyyy-MM-dd');
            result = result.filter(entry =>
                format(new Date(entry.examinationDate), 'yyyy-MM-dd') === selectedStr
            );
        }

        // Search Filter (Title or Content)
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            result = result.filter(entry =>
                entry.title.toLowerCase().includes(query) ||
                (entry.content && entry.content.toLowerCase().includes(query))
            );
        }

        // Tag Filter
        if (selectedTagId) {
            result = result.filter(entry =>
                entry.tags.some((tag: any) => tag.id === selectedTagId)
            );
        }

        setFilteredEntries(result);
    };

    const handleCreateNew = () => {
        router.push('/diary/new');
    };

    const clearAllFilters = () => {
        setSelectedDate(null);
        setSearchQuery('');
        setSelectedTagId(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-gradient-to-r from-slate-900 to-slate-800 p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-xl gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1 sm:mb-2">Nhật ký Sức khỏe</h1>
                    <p className="text-slate-400 text-sm sm:text-base">Theo dõi các lần khám bệnh và hồ sơ y tế của bạn.</p>
                </div>
                <Button onClick={handleCreateNew} size="lg" className="w-full sm:w-auto shadow-lg shadow-sky-500/20">
                    <Plus className="h-5 w-5 mr-2" />
                    Thêm ghi chép
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    {/* Search Section */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                        <label className="block text-sm font-medium text-slate-300 mb-2">Tìm kiếm</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                            <input
                                type="text"
                                placeholder="Tìm tiêu đề hoặc nội dung..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Tag Filter Section */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                        <label className="block text-sm font-medium text-slate-300 mb-2">Lọc theo thẻ</label>
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => setSelectedTagId(null)}
                                className={clsx(
                                    "px-3 py-1 rounded-full text-xs transition-all border",
                                    !selectedTagId
                                        ? "bg-sky-500 text-white border-sky-400"
                                        : "bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600"
                                )}
                            >
                                Tất cả
                            </button>
                            {availableTags.map(tag => (
                                <button
                                    key={tag.id}
                                    onClick={() => setSelectedTagId(selectedTagId === tag.id ? null : tag.id)}
                                    className={clsx(
                                        "px-3 py-1 rounded-full text-xs transition-all border flex items-center gap-1",
                                        selectedTagId === tag.id
                                            ? "bg-sky-500 text-white border-sky-400"
                                            : "bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600"
                                    )}
                                >
                                    <TagIcon className="h-3 w-3" />
                                    {tag.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <Calendar
                        entries={entries}
                        selectedDate={selectedDate}
                        onSelectDate={(date) => setSelectedDate(
                            selectedDate && date.getTime() === selectedDate.getTime() ? null : date
                        )}
                    />

                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 hidden lg:block">
                        <h3 className="text-slate-100 font-semibold mb-2">Thống kê nhanh</h3>
                        <div className="text-slate-400 text-sm space-y-2">
                            <div className="flex justify-between">
                                <span>Tổng cộng</span>
                                <span className="text-sky-400 font-mono">{entries.length}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Trong tháng này</span>
                                <span className="text-sky-400 font-mono">
                                    {entries.filter(e => new Date(e.examinationDate).getMonth() === new Date().getMonth()).length}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-lg sm:text-xl font-semibold text-slate-100 truncate">
                            {selectedDate
                                ? `Ghi chép cho ngày ${format(selectedDate, 'dd/MM/yyyy')}`
                                : searchQuery || selectedTagId
                                    ? 'Kết quả tìm kiếm'
                                    : 'Ghi chép gần đây'
                            }
                        </h2>
                        {(selectedDate || searchQuery || selectedTagId) && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={clearAllFilters}
                                className="text-sky-400 shrink-0"
                            >
                                Xóa bộ lọc
                            </Button>
                        )}
                    </div>

                    {loading ? (
                        <LoadingSpinner />
                    ) : filteredEntries.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredEntries.map((entry) => (
                                <DiaryEntryCard key={entry.id} entry={entry} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-slate-900/50 rounded-xl border border-slate-800 border-dashed">
                            <p className="text-slate-500">Không tìm thấy ghi chép nào.</p>
                            {(selectedDate || searchQuery || selectedTagId) ? (
                                <Button variant="ghost" className="mt-2 text-sky-400" onClick={clearAllFilters}>
                                    Xóa tất cả bộ lọc
                                </Button>
                            ) : (
                                <Button variant="ghost" className="mt-2 text-sky-400" onClick={handleCreateNew}>
                                    Tạo ghi chép đầu tiên của bạn
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
