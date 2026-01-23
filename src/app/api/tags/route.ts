import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const tags = await prisma.tag.findMany({
            orderBy: {
                name: 'asc',
            },
        });
        return NextResponse.json(tags);
    } catch (error) {
        console.error('Error fetching tags:', error);
        return NextResponse.json(
            { error: 'Failed to fetch tags' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const { name } = await request.json();

        if (!name) {
            return NextResponse.json(
                { error: 'Name is required' },
                { status: 400 }
            );
        }

        const tag = await prisma.tag.create({
            data: { name },
        });

        return NextResponse.json(tag, { status: 201 });
    } catch (error) {
        console.error('Error creating tag:', error);
        // Unique constraint violation code P2002
        if ((error as any).code === 'P2002') {
            return NextResponse.json(
                { error: 'Tag already exists' },
                { status: 409 }
            );
        }
        return NextResponse.json(
            { error: 'Failed to create tag' },
            { status: 500 }
        );
    }
}
