'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';
import { clsx } from 'clsx';

interface ToastProps {
    message: string;
    type?: 'success' | 'error';
    duration?: number;
    onClose: () => void;
}

export function Toast({ message, type = 'success', duration = 3000, onClose }: ToastProps) {
    const [progress, setProgress] = useState(100);

    useEffect(() => {
        const startTime = Date.now();
        const interval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
            setProgress(remaining);
            if (remaining === 0) {
                clearInterval(interval);
                onClose();
            }
        }, 10);

        return () => clearInterval(interval);
    }, [duration, onClose]);

    return (
        <div className="fixed top-24 right-4 z-[200] animate-in slide-in-from-right-full duration-300">
            <div className={clsx(
                "relative overflow-hidden min-w-[300px] p-4 rounded-2xl border shadow-2xl backdrop-blur-xl flex items-start gap-3",
                type === 'success'
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                    : "bg-red-500/10 border-red-500/20 text-red-500"
            )}>
                {type === 'success' ? (
                    <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" />
                ) : (
                    <XCircle className="h-5 w-5 shrink-0 mt-0.5" />
                )}

                <div className="flex-1">
                    <p className="font-semibold text-sm">
                        {type === 'success' ? 'Thành công' : 'Lỗi'}
                    </p>
                    <p className="text-sm opacity-90">{message}</p>
                </div>

                <button
                    onClick={onClose}
                    className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                >
                    <X className="h-4 w-4" />
                </button>

                {/* Progress Bar */}
                <div className="absolute bottom-0 left-0 h-1 bg-current opacity-20 w-full" />
                <div
                    className="absolute bottom-0 left-0 h-1 bg-current transition-all duration-100 ease-linear"
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
    );
}
