'use client';

import React, { useRef, useState } from 'react';
import { Image as ImageIcon, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ImageUploaderProps {
    images: string[]; // Array of publicIds
    onChange: (images: string[]) => void;
}

export function ImageUploader({ images, onChange }: ImageUploaderProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        const newImages = [...images];

        try {
            for (let i = 0; i < files.length; i++) {
                const formData = new FormData();
                formData.append('file', files[i]);

                const res = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData,
                });

                if (res.ok) {
                    const data = await res.json();
                    newImages.push(data.publicId);
                } else {
                    console.error('Failed to upload image');
                }
            }
            onChange(newImages);
        } catch (error) {
            console.error('Error uploading:', error);
        } finally {
            setUploading(false);
            // Reset input
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleRemove = (index: number) => {
        const newImages = [...images];
        newImages.splice(index, 1);
        onChange(newImages);
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-4">
                {images.map((publicId, idx) => (
                    <div key={publicId} className="relative group w-24 h-24 rounded-lg overflow-hidden bg-slate-800 border border-slate-700">
                        {/* We can use CldImage here if we installed next-cloudinary or just standard img with cloudinary url helper */}
                        {/* For simplicity without extra deps config, constructing URL. Ideally use CldImage */}
                        <img
                            src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,w_200,h_200/${publicId}`}
                            alt="Uploaded"
                            className="w-full h-full object-cover"
                        />
                        <button
                            onClick={() => handleRemove(idx)}
                            className="absolute top-1 right-1 p-1 bg-red-500/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            type="button"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </div>
                ))}
                {uploading && (
                    <div className="w-24 h-24 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-sky-500" />
                    </div>
                )}
            </div>

            <div>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    multiple
                    accept="image/*"
                />
                <Button
                    type="button"
                    variant="secondary"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                >
                    <ImageIcon className="h-4 w-4 mr-2" />
                    Thêm hình ảnh
                </Button>
            </div>
        </div>
    );
}
