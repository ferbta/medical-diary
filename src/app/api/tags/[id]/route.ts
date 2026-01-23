import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Check if tag is in use
        const tag = await prisma.tag.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { diaryEntries: true },
                },
            },
        });

        if (!tag) {
            return NextResponse.json({ error: 'Tag not found' }, { status: 404 });
        }

        if (tag._count.diaryEntries > 0) {
            return NextResponse.json(
                { error: 'Cannot delete tag because it is in use by diary entries', inUse: true },
                { status: 400 }
            );
        }

        await prisma.tag.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting tag:', error);
        return NextResponse.json(
            { error: 'Failed to delete tag' },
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
        const { name } = await request.json();

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        const tag = await prisma.tag.update({
            where: { id },
            data: { name },
        });

        return NextResponse.json(tag);
    } catch (error) {
        console.error('Error updating tag:', error);
        if ((error as any).code === 'P2002') {
            return NextResponse.json({ error: 'Tag with this name already exists' }, { status: 409 });
        }
        return NextResponse.json(
            { error: 'Failed to update tag' },
            { status: 500 }
        );
    }
}
