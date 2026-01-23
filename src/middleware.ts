import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const SECRET = new TextEncoder().encode(process.env.SECERT_KEY || 'default_secret');

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Allow static files, auth API, and public images
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/api/auth') ||
        pathname.startsWith('/favicon') ||
        pathname.startsWith('/icon') ||
        pathname === '/'
    ) {
        return NextResponse.next();
    }

    const token = request.cookies.get('admin_token')?.value;

    if (!token) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    try {
        // Verify JWT
        const { payload } = await jwtVerify(token, SECRET);

        // Note: Standard Prisma doesn't work in Edge/Middleware runtime.
        // For now, we rely on JWT verification for access protection.
        // Deep verification against DB can be done in server components or layouts.

        /*
        const admin = await prisma.admin.findUnique({
            where: { id: payload.userId as string }
        });

        if (!admin || admin.jwtToken !== token) {
            throw new Error('Invalid token');
        }
        */

        return NextResponse.next();
    } catch (error) {
        console.error('Middleware JWT Error:', error);
        // Clear invalid cookie
        const response = NextResponse.redirect(new URL('/', request.url));
        response.cookies.delete('admin_token');
        return response;
    }
}

export const config = {
    matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico).*)'],
};
