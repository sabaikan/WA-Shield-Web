import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth';

const protectedRoutes = ['/admin'];
const publicRoutes = ['/admin/login'];

export async function middleware(request: NextRequest) {
    const path = request.nextUrl.pathname;

    const isProtectedRoute = protectedRoutes.some((route) => path.startsWith(route));
    const isPublicRoute = publicRoutes.some((route) => path.startsWith(route));

    // Admin token cookie
    const token = request.cookies.get('admin_token')?.value;

    if (isProtectedRoute && !isPublicRoute) {
        if (!token) {
            return NextResponse.redirect(new URL('/admin/login', request.nextUrl));
        }

        try {
            const session = await verifyToken(token);

            if (!session) {
                return NextResponse.redirect(new URL('/admin/login', request.nextUrl));
            }

            if (session.role !== 'SUPER_ADMIN' && session.role !== 'MODERATOR') {
                return NextResponse.redirect(new URL('/', request.nextUrl));
            }

            return NextResponse.next();
        } catch (error) {
            return NextResponse.redirect(new URL('/admin/login', request.nextUrl));
        }
    }

    if (isPublicRoute && token) {
        return NextResponse.redirect(new URL('/admin', request.nextUrl));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/admin/:path*'],
};
