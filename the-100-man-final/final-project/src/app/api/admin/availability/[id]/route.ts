import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// DELETE /api/admin/availability/[id]?force=true
//
// Refuses to delete a slot that's already booked unless ?force=true is
// passed — this stops the admin from accidentally wiping out a slot a
// customer has an active job request against. The UI shows a confirm
// dialog before adding that flag.
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const force = url.searchParams.get("force") === "true";

    const slot = await db.workerAvailability.findUnique({ where: { id } });
    if (!slot) {
      return NextResponse.json({ error: "Slot not found." }, { status: 404 });
    }

    if (slot.isBooked && !force) {
      return NextResponse.json(
        { error: "This slot has a booking against it. Pass ?force=true to delete anyway." },
        { status: 409 },
      );
    }

    // Job requests reference this slot via a nullable foreign key
    // (onDelete: SetNull in the schema), so deleting it just detaches
    // the historical request rather than deleting the request itself.
    await db.workerAvailability.delete({ where: { id } });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[DELETE /api/admin/availability/[id]]", error);
    return NextResponse.json({ error: "Could not delete slot." }, { status: 500 });
  }
}
