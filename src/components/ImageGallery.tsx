'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ImageGalleryProps {
    images: { publicId: string }[];
}

export function ImageGallery({ images }: ImageGalleryProps) {
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

    const openLightbox = (index: number) => setLightboxIndex(index);
    const closeLightbox = () => setLightboxIndex(null);

    const nextImage = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (lightboxIndex !== null) {
            setLightboxIndex((prev) => (prev !== null && prev < images.length - 1 ? prev + 1 : 0));
        }
    };

    const prevImage = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (lightboxIndex !== null) {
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
                <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4">
                    <button
                        onClick={closeLightbox}
                        className="absolute top-4 right-4 text-slate-400 hover:text-white p-2"
                    >
                        <X className="h-8 w-8" />
                    </button>

                    <button
                        onClick={prevImage}
                        className="absolute left-4 text-slate-400 hover:text-white p-2 bg-black/50 rounded-full"
                    >
                        <ChevronLeft className="h-8 w-8" />
                    </button>

                    <div className="max-w-5xl max-h-[85vh] w-full h-full flex items-center justify-center relative">
                        <img
                            src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/q_auto,f_auto/${images[lightboxIndex].publicId}`}
                            alt="Full screen view"
                            className="max-w-full max-h-full object-contain rounded-md shadow-2xl"
                        />
                        <div className="absolute bottom-[-40px] text-white/50 text-sm">
                            Hình ảnh {lightboxIndex + 1} / {images.length}
                        </div>
                    </div>

                    <button
                        onClick={nextImage}
                        className="absolute right-4 text-slate-400 hover:text-white p-2 bg-black/50 rounded-full"
                    >
                        <ChevronRight className="h-8 w-8" />
                    </button>
                </div>
            )}
        </>
    );
}
