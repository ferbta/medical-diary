'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/Calendar';
import { DiaryEntryCard } from '@/components/DiaryEntryCard';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/Loading';

export default function DashboardPage() {
    const router = useRouter();
    const [entries, setEntries] = useState<any[]>([]);
    const [filteredEntries, setFilteredEntries] = useState<any[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchEntries();
    }, []);

    useEffect(() => {
        if (selectedDate) {
            const selectedStr = format(selectedDate, 'yyyy-MM-dd');
            const filtered = entries.filter(entry =>
                format(new Date(entry.examinationDate), 'yyyy-MM-dd') === selectedStr
            );
            setFilteredEntries(filtered);
        } else {
            setFilteredEntries(entries);
        }
    }, [selectedDate, entries]);

    const fetchEntries = async () => {
        try {
            setLoading(true);
            // Fetches all entries for now to populate calendar dots
            // In production, might want to limit to current month range + extra
            const res = await fetch('/api/diary');
            if (res.ok) {
                const data = await res.json();
                setEntries(data);
                setFilteredEntries(data);
            }
        } catch (error) {
            console.error('Failed to fetch entries', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateNew = () => {
        router.push('/diary/new');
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
                                : 'Ghi chép gần đây'
                            }
                        </h2>
                        {selectedDate && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedDate(null)}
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
                            <Button variant="ghost" className="mt-2 text-sky-400" onClick={handleCreateNew}>
                                Tạo ghi chép đầu tiên của bạn
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
