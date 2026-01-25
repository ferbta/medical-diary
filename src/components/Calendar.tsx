'use client';
export const dynamic = 'force-dynamic';

import React from 'react';
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addMonths,
    subMonths
} from 'date-fns';
import { vi } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from './ui/Button';

interface CalendarProps {
    entries?: { examinationDate: string | Date }[];
    selectedDate: Date | null;
    onSelectDate: (date: Date) => void;
}

export function Calendar({ entries = [], selectedDate, onSelectDate }: CalendarProps) {
    const [currentMonth, setCurrentMonth] = React.useState(new Date());

    const onNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const onPrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const days = eachDayOfInterval({
        start: startDate,
        end: endDate,
    });

    const hasEntry = (date: Date) => {
        return entries.some(entry => isSameDay(new Date(entry.examinationDate), date));
    };

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-100 capitalize">
                    {format(currentMonth, 'MMMM yyyy', { locale: vi })}
                </h2>
                <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={onPrevMonth} type="button">
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={onNextMonth} type="button">
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-7 text-center text-xs text-slate-500 mb-2">
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(day => (
                    <div key={day} className="py-1">{day}</div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
                {days.map((day, idx) => {
                    const isSelected = selectedDate && isSameDay(day, selectedDate);
                    const isCurrentMonth = isSameMonth(day, monthStart);
                    const hasData = hasEntry(day);

                    return (
                        <button
                            key={day.toString()}
                            type="button"
                            onClick={() => onSelectDate(day)}
                            className={clsx(
                                'h-9 w-9 rounded-full flex items-center justify-center text-sm transition-all relative',
                                !isCurrentMonth && 'text-slate-600',
                                isCurrentMonth && !isSelected && 'text-slate-300 hover:bg-slate-800',
                                isSelected && 'bg-sky-500 text-white shadow-lg shadow-sky-500/20',
                                hasData && !isSelected && 'bg-slate-800 font-semibold text-sky-400 border border-slate-700',
                            )}
                        >
                            {format(day, 'd')}
                            {hasData && !isSelected && (
                                <div className="absolute bottom-1 w-1 h-1 bg-sky-400 rounded-full" />
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

