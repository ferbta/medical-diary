import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DiaryEntry } from '@prisma/client';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const date = searchParams.get('date');
        const month = searchParams.get('month');
        const year = searchParams.get('year');

        let whereClause: any = {};

        if (date) {
            // Filter by specific date
            const targetDate = new Date(date);
            const nextDay = new Date(targetDate);
            nextDay.setDate(nextDay.getDate() + 1);

            whereClause.examinationDate = {
                gte: targetDate,
                lt: nextDay,
            };
        } else if (month && year) {
            // Filter by month
            const targetDate = new Date(parseInt(year), parseInt(month) - 1, 1);
            const nextMonth = new Date(parseInt(year), parseInt(month), 1);

            whereClause.examinationDate = {
                gte: targetDate,
                lt: nextMonth,
            };
        }

        const entries = await prisma.diaryEntry.findMany({
            where: whereClause,
            include: {
                tags: true,
                images: true,
            },
            orderBy: {
                examinationDate: 'desc',
            },
        });

        return NextResponse.json(entries);
    } catch (error) {
        console.error('Error fetching diary entries:', error);
        return NextResponse.json(
            { error: 'Không thể tải danh sách nhật ký' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { title, content, examinationDate, tagIDs, images } = body; // images is array of public_id strings

        if (!title || !examinationDate) {
            return NextResponse.json(
                { error: 'Thiếu thông tin bắt buộc (Tiêu đề hoặc Ngày khám)' },
                { status: 400 }
            );
        }

        const entry = await prisma.diaryEntry.create({
            data: {
                title,
                content,
                examinationDate: new Date(examinationDate),
                tags: {
                    connect: tagIDs?.map((id: string) => ({ id })) || [],
                },
                images: {
                    create: images?.map((publicId: string) => ({ publicId })) || [],
                },
            },
            include: {
                tags: true,
                images: true,
            },
        });

        return NextResponse.json(entry, { status: 201 });
    } catch (error) {
        console.error('Error creating diary entry:', error);
        return NextResponse.json(
            { error: 'Failed to create diary entry' },
            { status: 500 }
        );
    }
}
