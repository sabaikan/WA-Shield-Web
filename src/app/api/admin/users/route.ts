import { NextResponse } from "next/server";
import { PrismaClient } from "@/generated/prisma/client";
import { getSession } from "@/lib/auth";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session || (session as any).role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { name, email, password, role } = await request.json();

        if (!name || !email || !password) {
            return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return NextResponse.json({ error: "User with this email already exists" }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: role || "MODERATOR",
            },
        });

        // Audit log
        await prisma.systemLog.create({
            data: {
                action: "USER_CREATED",
                targetId: newUser.id,
                userId: (session as any).id,
            }
        });

        const { password: _, ...userWithoutPassword } = newUser;
        return NextResponse.json(userWithoutPassword);
    } catch (error) {
        console.error("Create user error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
