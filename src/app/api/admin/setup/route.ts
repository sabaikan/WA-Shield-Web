import { NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// WARN: Remove or secure this endpoint in production.
// This is used just to easily bootstrap the first admin account.
export async function GET() {
    try {
        const adminCount = await prisma.user.count({ where: { role: 'SUPER_ADMIN' } });

        if (adminCount > 0) {
            return NextResponse.json({ message: 'Super admin already exists.' }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash('admin123', 10);

        const superAdmin = await prisma.user.create({
            data: {
                email: 'admin@washield.com',
                password: hashedPassword,
                name: 'Super Admin',
                role: 'SUPER_ADMIN'
            }
        });

        return NextResponse.json({
            message: 'Super admin created successfully',
            email: 'admin@washield.com',
            password: 'admin123'
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
