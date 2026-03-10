import { NextResponse } from "next/server";
import { PrismaClient } from "@/generated/prisma/client";
import { getSession } from "@/lib/auth";

const prisma = new PrismaClient();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getSession();
        const userSession = session as any;

        if (!userSession || (userSession.role !== "SUPER_ADMIN" && userSession.role !== "MODERATOR")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { status } = await request.json();
        const resolvedParams = await params;
        const { id } = resolvedParams;

        if (!status || !["APPROVED", "REJECTED"].includes(status)) {
            return NextResponse.json({ error: "Invalid status" }, { status: 400 });
        }

        const report = await prisma.report.update({
            where: { id },
            data: {
                status,
                reviewedById: userSession.id,
                reviewedAt: new Date(),
            },
        });

        // Create audit log
        await prisma.systemLog.create({
            data: {
                action: `REPORT_${status}`,
                targetId: report.id,
                userId: userSession.id,
            }
        });

        return NextResponse.json({ success: true, report });
    } catch (error) {
        console.error("Moderation error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getSession();
        const userSession = session as any;

        if (!userSession || (userSession.role !== "SUPER_ADMIN" && userSession.role !== "MODERATOR")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { callerNumber, description, category } = await request.json();
        const resolvedParams = await params;
        const { id } = resolvedParams;

        if (!callerNumber || !description) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const report = await prisma.report.update({
            where: { id },
            data: {
                callerNumber,
                description,
                category,
                reviewedById: userSession.id,
                reviewedAt: new Date(),
            },
        });

        // Create audit log
        await prisma.systemLog.create({
            data: {
                action: "REPORT_UPDATED_ADMIN",
                targetId: report.id,
                userId: userSession.id,
            }
        });

        return NextResponse.json(report);
    } catch (error) {
        console.error("Report update error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
