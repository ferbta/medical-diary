import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Validate ID format (MongoDB ObjectId is 24 chars hex)
        if (!id || id.length !== 24) {
            return NextResponse.json({ error: 'ID không hợp lệ' }, { status: 400 });
        }

        const entry = await prisma.diaryEntry.findUnique({
            where: { id },
            include: {
                tags: true,
                images: true,
            },
        });

        if (!entry) {
            return NextResponse.json({ error: 'Không tìm thấy mục nhật ký' }, { status: 404 });
        }

        return NextResponse.json(entry);
    } catch (error) {
        console.error('Error fetching diary entry:', error);
        return NextResponse.json(
            { error: 'Không thể tải mục nhật ký' },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { title, content, examinationDate, tagIDs, images } = body;
        // images: array of { publicId: string } or similar?
        // Let's assume images prop in body serves to ADD new images. 
        // Deleting images is tricky. Usually we might replace the whole list or handle image deletion separately.
        // For simplicity: we'll assume the frontend sends the FULL list of desired images (by publicId) or we treat them additively.
        // Given the complexity of "updating" images (some existing, some new), a common strategy is to delete all relations and re-create, 
        // BUT we must not lose the image entities if we want to keep them.
        // Actually, simpler: 
        // 1. Update text fields.
        // 2. Update tags (set tags).
        // 3. Update images... this might be: Add new ones. 
        // If the requirement is "Update", usually we might want to remove some too.
        // Let's implement a simple "replace tags" strategy. 
        // For images, we will accept a list of publicIds to KEEP or ADD.
        // Ideally the frontend sends `{ images: ['pid1', 'pid2'] }` which represents the current state.
        // So we delete existing images for this entry and recreate them? That changes their IDs but keeps publicIds.
        // That's acceptable for this scope.

        if (!id) return NextResponse.json({ error: 'Thiếu ID' }, { status: 400 });

        const updateData: any = {
            title,
            content,
            examinationDate: examinationDate ? new Date(examinationDate) : undefined,
        };

        // If tagIDs provided, update them.
        if (tagIDs) {
            updateData.tags = {
                set: tagIDs.map((tid: string) => ({ id: tid })),
            };
        }

        // If images provided (array of strings), we can sync them.
        // Strategy: Delete all images for this entry, then create new ones. 
        // NOTE: This deletes the DB records, not the Cloudinary assets. 
        // In a real app we'd want to delete from Cloudinary too if they are removed.
        // For this scope, we'll just handle the DB side.
        if (images && Array.isArray(images)) {
            // Transaction might be better, but we can do it in the update with strictly `deleteMany` then `create`.
            // Prisma updates with `deleteMany` inside `update` is supported.
            updateData.images = {
                deleteMany: {},
                create: images.map((publicId: string) => ({ publicId })),
            };
        }

        const updatedEntry = await prisma.diaryEntry.update({
            where: { id },
            data: updateData,
            include: {
                tags: true,
                images: true,
            },
        });

        return NextResponse.json(updatedEntry);

    } catch (error) {
        console.error('Error updating diary entry:', error);
        return NextResponse.json(
            { error: 'Không thể cập nhật mục nhật ký' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Images are set to cascade delete in schema, so we just delete the entry.
        // We should ideally delete images from Cloudinary too, but that's an enhancement.

        await prisma.diaryEntry.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting diary entry:', error);
        return NextResponse.json(
            { error: 'Không thể xóa mục nhật ký' },
            { status: 500 }
        );
    }
}
