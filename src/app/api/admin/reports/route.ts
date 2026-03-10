import { NextResponse } from "next/server";
import { PrismaClient } from "@/generated/prisma/client";
import { getSession } from "@/lib/auth";

const prisma = new PrismaClient();

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session || ((session as any).role !== "SUPER_ADMIN" && (session as any).role !== "MODERATOR")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { callerNumber, description, category } = await request.json();

        if (!callerNumber || !description) {
            return NextResponse.json({ error: "Nomor dan deskripsi wajib diisi" }, { status: 400 });
        }

        const report = await prisma.report.create({
            data: {
                callerNumber,
                description,
                category: category || "PENIPUAN",
                status: "APPROVED",
                reviewedById: (session as any).id,
            },
        });

        // Audit log
        await prisma.systemLog.create({
            data: {
                action: "REPORT_CREATED_ADMIN",
                targetId: report.id,
                userId: (session as any).id,
            }
        });

        return NextResponse.json(report);
    } catch (error) {
        console.error("Report Create Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
