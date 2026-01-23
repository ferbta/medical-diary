'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ImageGalleryProps {
    images: { publicId: string }[];
}

export function ImageGallery({ images }: ImageGalleryProps) {
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
    const [imageLoading, setImageLoading] = useState(false);

    const openLightbox = (index: number) => {
        setImageLoading(true);
        setLightboxIndex(index);
    };
    const closeLightbox = () => setLightboxIndex(null);

    const nextImage = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (lightboxIndex !== null) {
            setImageLoading(true);
            setLightboxIndex((prev) => (prev !== null && prev < images.length - 1 ? prev + 1 : 0));
        }
    };

    const prevImage = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (lightboxIndex !== null) {
            setImageLoading(true);
            setLightboxIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : images.length - 1));
        }
    };

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (lightboxIndex === null) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') nextImage();
            if (e.key === 'ArrowLeft') prevImage();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [lightboxIndex]);

    if (!images || images.length === 0) return null;

    return (
        <>
            {/* Grid View */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {images.map((img, idx) => (
                    <div
                        key={img.publicId}
                        className="aspect-square bg-slate-800 rounded-xl overflow-hidden cursor-pointer hover:opacity-90 transition-opacity border border-slate-700"
                        onClick={() => openLightbox(idx)}
                    >
                        <img
                            src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,w_400,h_400/${img.publicId}`}
                            alt={`Gallery image ${idx + 1}`}
                            className="w-full h-full object-cover"
                        />
                    </div>
                ))}
            </div>

            {/* Lightbox Modal */}
            {lightboxIndex !== null && (
                <div
                    className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={closeLightbox}
                >
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            closeLightbox();
                        }}
                        className="absolute top-[74px] right-6 md:top-[74px] md:right-12 text-slate-300 hover:text-white p-3 z-[110] bg-slate-800/80 hover:bg-slate-700/80 rounded-full transition-all shadow-lg border border-slate-700/50"
                        title="Đóng"
                    >
                        <X className="h-6 w-6 md:h-8 md:w-8" />
                    </button>

                    <button
                        onClick={prevImage}
                        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white p-2 md:p-3 z-[110] bg-slate-800/50 hover:bg-slate-700/50 rounded-full transition-all"
                    >
                        <ChevronLeft className="h-6 w-6 md:h-10 md:w-10" />
                    </button>

                    <div
                        className="max-w-5xl max-h-[75vh] md:max-h-[85vh] w-full h-full flex flex-col items-center justify-center relative z-[105]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {imageLoading && (
                            <div className="absolute inset-0 flex items-center justify-center z-[106] bg-black/20">
                                <Loader2 className="h-10 w-10 animate-spin text-sky-500" />
                            </div>
                        )}
                        <img
                            src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/q_auto,f_auto/${images[lightboxIndex].publicId}`}
                            alt="Full screen view"
                            className="max-w-full max-h-full object-contain rounded-md shadow-2xl"
                            onLoad={() => setImageLoading(false)}
                            onError={() => setImageLoading(false)}
                        />
                        <div className="absolute bottom-[-50px] md:bottom-[-60px] text-white/50 text-xs md:text-sm font-medium bg-slate-900/50 px-3 py-1 rounded-full border border-slate-800/50">
                            Hình ảnh {lightboxIndex + 1} / {images.length}
                        </div>
                    </div>

                    <button
                        onClick={nextImage}
                        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white p-2 md:p-3 z-[110] bg-slate-800/50 hover:bg-slate-700/50 rounded-full transition-all"
                    >
                        <ChevronRight className="h-6 w-6 md:h-10 md:w-10" />
                    </button>
                </div>
            )}
        </>
    );
}
