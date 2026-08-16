import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const addSlotSchema = z.object({
  startTime: z.string().datetime({ offset: true }).or(z.string().min(1)),
});

// POST /api/admin/workers/[id]/availability — add a new open slot.
// The admin can call this any time, for any future (or even past, if
// backfilling records) date — there's no restriction on how far ahead
// or how many slots can exist.
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const worker = await db.worker.findUnique({ where: { id } });
    if (!worker) {
      return NextResponse.json({ error: "Worker not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const parsed = addSlotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "A valid date/time is required." }, { status: 400 });
    }

    const startTime = new Date(parsed.data.startTime);
    if (Number.isNaN(startTime.valueOf())) {
      return NextResponse.json({ error: "That date/time could not be parsed." }, { status: 400 });
    }

    const slot = await db.workerAvailability.create({
      data: {
        workerId: id,
        startTime,
        isBooked: false,
      },
    });

    return NextResponse.json(slot, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/workers/[id]/availability]", error);
    return NextResponse.json({ error: "Could not add availability." }, { status: 500 });
  }
}
