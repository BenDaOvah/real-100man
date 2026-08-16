import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/admin/workers — every worker (active or not), all availability
// slots regardless of date, so the owner can manage past + future dates.
// The public /api/workers route deliberately filters to active + future
// only; this one is intentionally broader since it's owner-only.
export async function GET() {
  try {
    const workers = await db.worker.findMany({
      include: {
        availability: {
          orderBy: { startTime: "asc" },
        },
      },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(workers);
  } catch (error) {
    console.error("[GET /api/admin/workers]", error);
    return NextResponse.json({ error: "Failed to load workers." }, { status: 500 });
  }
}
