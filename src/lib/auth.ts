import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-development-only-do-not-use-in-production';
const encodedSecret = new TextEncoder().encode(JWT_SECRET);

export async function signToken(payload: any) {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(encodedSecret);
}

export async function verifyToken(token: string) {
    try {
        const { payload } = await jwtVerify(token, encodedSecret);
        return payload;
    } catch (error) {
        return null;
    }
}

export async function getSession(req?: NextRequest) {
    let token: string | undefined;

    if (req) {
        token = req.cookies.get('admin_token')?.value;
    } else {
        const cookieStore = await cookies();
        token = cookieStore.get('admin_token')?.value;
    }

    if (!token) return null;

    return await verifyToken(token);
}
