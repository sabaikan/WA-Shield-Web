import { NextResponse } from "next/server";
import { PrismaClient } from "@/generated/prisma/client";
import bcrypt from "bcrypt";
import { signToken } from "@/lib/auth";
import { cookies } from "next/headers";

const prisma = new PrismaClient();

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email, password } = body;

        if (!name || !email || !password) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json({ error: "Email already exists" }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Provide default role if this is your first admin user creation logic
        // You could also ensure that only SUPER_ADMIN can create other admins via API
        // For now, anyone registered will just be a USER unless configured otherwise manually.
        // Assuming simple config for demo:
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: "USER", // change manually in DB for Super Admin later 
            },
        });

        const sessionData = {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            }
        };

        const session = await signToken(sessionData);

        const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day
        const cookieStore = await cookies();
        cookieStore.set("admin_token", session, {
            expires,
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
        });

        return NextResponse.json({ success: true, user: sessionData.user }, { status: 201 });
    } catch (error: any) {
        console.error("Register error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
