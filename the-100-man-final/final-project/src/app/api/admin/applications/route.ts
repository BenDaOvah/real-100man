import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/admin/applications — every "Work With Us" submission, newest first.
// Protected by middleware.ts — no additional check needed here.
export async function GET() {
  try {
    const applications = await db.workerApplication.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(applications);
  } catch (error) {
    console.error("[GET /api/admin/applications]", error);
    return NextResponse.json({ error: "Failed to load applications." }, { status: 500 });
  }
}
